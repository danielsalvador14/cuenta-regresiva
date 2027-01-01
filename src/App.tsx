import { useEffect, useRef, useState, type FormEvent } from 'react';
import { KeyRound, Play, Square, Volume2, VolumeX } from 'lucide-react';
import Confetti from './components/Confetti';
import { Button } from './components/ui';
import { createCountdownAudio, type CountdownAudio } from './lib/audio';
import { FINAL_SECONDS, getNewYear, getRemaining } from './lib/countdown';
import { WrongPassphraseError } from './lib/privateVoice';

const TICK_MS = 50;
/** La prueba empieza un poco antes de los 10 segundos y deja ver el festejo. */
const TEST_LEAD_MS = 13_000;
const TEST_CELEBRATION_MS = 10_000;

type SoundState = 'off' | 'loading' | 'on' | 'error';
/** Voz en uso: la generada, o la privada tras escribir su clave. */
type VoiceState = 'generated' | 'unlocking' | 'private' | 'wrong' | 'error';

const pad = (n: number) => String(n).padStart(2, '0');

export default function App() {
  const [now, setNow] = useState(() => Date.now());
  const [testTarget, setTestTarget] = useState<number | null>(null);
  const [sound, setSound] = useState<SoundState>('off');
  const [voice, setVoice] = useState<VoiceState>('generated');
  const [passphrase, setPassphrase] = useState('');
  const audioRef = useRef<CountdownAudio | null>(null);

  const newYear = getNewYear(now);
  const testing = testTarget !== null && now < testTarget + TEST_CELEBRATION_MS;
  const target = testing ? testTarget : newYear;
  const remaining = getRemaining(target, now);
  const celebrating = remaining.totalSeconds === 0;
  const final = !celebrating && remaining.totalSeconds <= FINAL_SECONDS;
  // Una prueba no debe pisar la cuenta de verdad.
  const canTest = newYear <= now || newYear - now > TEST_LEAD_MS + TEST_CELEBRATION_MS + 5_000;

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => audioRef.current?.sync(target), [target, now]);

  // Con el sonido activado, evita que la pantalla se apague antes de medianoche.
  useEffect(() => {
    if (sound !== 'on' || !('wakeLock' in navigator)) return;
    const keepAwake = () => {
      if (document.visibilityState === 'visible') navigator.wakeLock.request('screen').catch(() => undefined);
    };
    keepAwake();
    document.addEventListener('visibilitychange', keepAwake);
    return () => document.removeEventListener('visibilitychange', keepAwake);
  }, [sound]);

  /** Activa el sonido y, si hay una clave escrita, la voz privada. Sin clave usa la generada. */
  const enableSound = async () => {
    if (!audioRef.current) {
      setSound('loading');
      try {
        audioRef.current = await createCountdownAudio();
        setSound('on');
      } catch (err) {
        console.error(err);
        setSound('error');
        return;
      }
    }
    if (voice === 'private' || !passphrase.trim()) return;
    setVoice('unlocking');
    try {
      await audioRef.current.usePrivateVoice(passphrase);
      setVoice('private');
      setPassphrase('');
    } catch (err) {
      if (!(err instanceof WrongPassphraseError)) console.error(err);
      setVoice(err instanceof WrongPassphraseError ? 'wrong' : 'error');
    }
  };

  const onSubmitPassphrase = (event: FormEvent) => {
    event.preventDefault();
    void enableSound();
  };

  const startTest = async () => {
    await enableSound();
    setTestTarget(Date.now() + TEST_LEAD_MS);
  };

  const busy = sound === 'loading' || voice === 'unlocking';
  const units = [
    { label: 'días', value: remaining.days },
    { label: 'horas', value: remaining.hours },
    { label: 'minutos', value: remaining.minutes },
    { label: 'segundos', value: remaining.seconds },
  ];

  return (
    <main className="flex min-h-full flex-col items-center justify-between gap-8 p-6 text-center">
      {celebrating && <Confetti />}
      <header>
        <p className="text-slate-400">Hora del sistema</p>
        <p className="font-display text-3xl tabular-nums">
          {new Date(now).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
        </p>
        {testing && <p className="mt-2 rounded-full bg-rose-600 px-4 py-1 text-sm font-semibold text-white">Modo de prueba</p>}
      </header>

      {celebrating ? (
        <h1 className="final-number font-display text-[min(13vw,22vh)] leading-tight font-bold text-amber-400">
          ¡Feliz Año Nuevo {new Date(newYear).getFullYear()}!
        </h1>
      ) : final ? (
        <p key={remaining.totalSeconds} className="final-number font-display text-[min(48vh,70vw)] leading-none font-bold text-amber-400">
          {remaining.totalSeconds}
        </p>
      ) : (
        <section>
          <h1 className="mb-8 font-display text-4xl font-semibold">
            Faltan para el {new Date(newYear).getFullYear()}
          </h1>
          <div className="grid grid-cols-2 gap-x-10 gap-y-6 sm:grid-cols-4">
            {units.map(({ label, value }) => (
              <div key={label}>
                <p className="font-display text-7xl font-bold text-amber-400 tabular-nums md:text-9xl">{pad(value)}</p>
                <p className="mt-2 text-slate-400">{label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="relative">
        <div className="flex flex-wrap justify-center gap-3">
          <Button primary={sound !== 'on'} disabled={sound === 'on' || busy} onClick={enableSound}>
            {sound === 'on' ? <Volume2 size={20} /> : <VolumeX size={20} />}
            {sound === 'on' ? 'Sonido activado' : sound === 'loading' ? 'Cargando…' : 'Activar sonido'}
          </Button>
          {testing ? (
            <Button onClick={() => setTestTarget(null)}>
              <Square size={20} /> Detener prueba
            </Button>
          ) : (
            <Button disabled={!canTest || busy} onClick={startTest}>
              <Play size={20} /> Probar
            </Button>
          )}
        </div>
        {voice !== 'private' && !final && !celebrating && (
          <form onSubmit={onSubmitPassphrase} className="mt-4 flex flex-wrap justify-center gap-3">
            <input
              type="password"
              autoComplete="current-password"
              aria-label="Clave de la voz privada"
              placeholder="Clave de voz (opcional)"
              value={passphrase}
              onChange={(event) => setPassphrase(event.target.value)}
              className="w-60 rounded-full border border-slate-600 bg-slate-900 px-5 py-3 placeholder:text-slate-500"
            />
            <Button type="submit" disabled={busy || !passphrase.trim()}>
              <KeyRound size={20} /> {voice === 'unlocking' ? 'Abriendo…' : 'Usar voz privada'}
            </Button>
          </form>
        )}
        {voice === 'wrong' && <p role="alert" className="mt-3 text-sm text-rose-400">✖ Clave incorrecta: se usará la voz generada.</p>}
        {voice === 'error' && <p role="alert" className="mt-3 text-sm text-rose-400">✖ No se pudo abrir la voz privada: se usará la generada.</p>}
        <p role="status" className="mt-4 text-sm text-slate-400">
          {sound === 'on'
            ? `Voz ${voice === 'private' ? 'privada' : 'generada'}. Deja esta pestaña abierta y el equipo encendido.`
            : sound === 'error'
              ? '✖ No se pudo activar el sonido. Inténtalo de nuevo.'
              : '⚠ Sin sonido: actívalo para oír la alarma y la voz.'}
        </p>
      </footer>
    </main>
  );
}
