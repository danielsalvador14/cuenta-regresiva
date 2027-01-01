import { FINAL_SECONDS } from './countdown';
import { decryptPrivateVoice } from './privateVoice';

const VOICE_URLS = import.meta.glob<string>('../assets/voces/*.mp3', { query: '?url', import: 'default', eager: true });

/**
 * Anticipación con la que se programa el audio (ms). Supera el minuto porque los navegadores
 * pueden despertar a las pestañas ocultas solo una vez por minuto.
 */
const LOOKAHEAD_MS = 90_000;
/** Desfase tolerado entre el reloj del sistema y el del audio antes de reprogramar (ms). */
const MAX_DRIFT_MS = 150;

export interface CountdownAudio {
  /** Programa, corrige o cancela el audio según el objetivo; se llama en cada tic. */
  sync: (target: number) => void;
  /** Cambia a la voz privada; si falla, sigue la voz generada. */
  usePrivateVoice: (passphrase: string) => Promise<void>;
}

interface Schedule {
  target: number;
  /** Hora del sistema (ms) que corresponde al segundo 0 del reloj del audio. */
  offset: number;
  output: GainNode;
}

function beep(ctx: AudioContext, output: AudioNode, at: number, freq: number, duration: number, volume: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.005);
  gain.gain.setValueAtTime(volume, at + duration - 0.02);
  gain.gain.linearRampToValueAtTime(0, at + duration);
  osc.connect(gain).connect(output);
  osc.start(at);
  osc.stop(at + duration);
}

/**
 * Prepara el audio. Debe llamarse desde un clic: los navegadores no dejan sonar nada antes.
 * Falla si alguna voz no se puede cargar.
 */
export async function createCountdownAudio(): Promise<CountdownAudio> {
  const ctx = new AudioContext();
  await ctx.resume();
  let voices = new Map<string, AudioBuffer>();
  await Promise.all(
    Object.entries(VOICE_URLS).map(async ([path, url]) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`No se pudo cargar la voz ${path}`);
      const name = path.slice(path.lastIndexOf('/') + 1, -'.mp3'.length);
      voices.set(name, await ctx.decodeAudioData(await response.arrayBuffer()));
    }),
  );

  const playVoice = (output: AudioNode, name: string, at: number) => {
    const buffer = voices.get(name);
    if (!buffer) throw new Error(`Falta la voz ${name}`);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(output);
    source.start(at);
  };

  const plan = (target: number, offset: number): Schedule => {
    const output = ctx.createGain();
    output.connect(ctx.destination);
    for (let n = FINAL_SECONDS; n >= 0; n--) {
      const at = (target - n * 1000 - offset) / 1000;
      if (at < ctx.currentTime) continue; // ese segundo ya pasó
      if (n === 0) {
        [523, 659, 784, 1047].forEach((freq, i) => beep(ctx, output, at + i * 0.09, freq, 0.5, 0.08));
        playVoice(output, 'feliz', at + 0.3);
      } else {
        // La primera alarma es más larga; después, dos pitidos por segundo.
        const beeps = n === FINAL_SECONDS ? 3 : 2;
        for (let i = 0; i < beeps; i++) beep(ctx, output, at + i * 0.1, i % 2 ? 1175 : 880, 0.08, 0.3);
        playVoice(output, String(n), at + beeps * 0.1);
      }
    }
    return { target, offset, output };
  };

  let schedule: Schedule | null = null;
  const cancel = () => {
    schedule?.output.disconnect();
    schedule = null;
  };
  return {
    async usePrivateVoice(passphrase) {
      const decoded = new Map<string, AudioBuffer>();
      for (const [name, file] of await decryptPrivateVoice(passphrase)) decoded.set(name, await ctx.decodeAudioData(file));
      for (const name of voices.keys()) if (!decoded.has(name)) throw new Error(`Falta la voz privada ${name}`);
      voices = decoded;
      cancel(); // el siguiente sync reprograma con la voz nueva
    },
    sync(target) {
      // El navegador puede pausar el audio (suspensión del equipo, llamada en el móvil).
      if (ctx.state !== 'running') {
        void ctx.resume();
        return;
      }
      const now = Date.now();
      const offset = now - ctx.currentTime * 1000;
      if (schedule && (schedule.target !== target || Math.abs(schedule.offset - offset) > MAX_DRIFT_MS)) {
        cancel();
      }
      if (!schedule && target > now && target - now <= LOOKAHEAD_MS) schedule = plan(target, offset);
    },
  };
}
