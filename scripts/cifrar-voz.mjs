// Cifra voz-propia/*.mp3 en src/assets/voz-privada.bin. Uso: node scripts/cifrar-voz.mjs
// La clave se lee de voz-propia/clave.txt; si no existe, se genera una al azar.
// Formato: sal (16 bytes) + iv (12 bytes) + AES-256-GCM de un JSON { nombre: mp3 en base64 }.
// Debe coincidir con src/lib/privateVoice.ts.
import { randomBytes, randomInt, webcrypto } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const ITERATIONS = 600_000;
const MIN_LENGTH = 16;
const NAMES = [...Array.from({ length: 10 }, (_, i) => String(i + 1)), 'feliz'];
const dir = new URL('../voz-propia/', import.meta.url);
const keyFile = new URL('clave.txt', dir);

if (!existsSync(keyFile)) {
  const letters = 'abcdefghjkmnpqrstuvwxyz23456789'; // sin caracteres que se confundan
  const group = () => Array.from({ length: 4 }, () => letters[randomInt(letters.length)]).join('');
  writeFileSync(keyFile, `${Array.from({ length: 5 }, group).join('-')}\n`, { mode: 0o600 });
}
const passphrase = readFileSync(keyFile, 'utf8').trim();
// El archivo cifrado es público: una clave corta se podría adivinar probando.
if (passphrase.length < MIN_LENGTH) throw new Error(`La clave debe tener al menos ${MIN_LENGTH} caracteres`);

const files = Object.fromEntries(NAMES.map((name) => [name, readFileSync(new URL(`${name}.mp3`, dir)).toString('base64')]));
const salt = randomBytes(16);
const iv = randomBytes(12);
const base = await webcrypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
const key = await webcrypto.subtle.deriveKey(
  { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
  base,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt'],
);
const data = await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(files)));
writeFileSync(new URL('../src/assets/voz-privada.bin', import.meta.url), Buffer.concat([salt, iv, Buffer.from(data)]));
console.log('✔ src/assets/voz-privada.bin actualizado; la clave está en voz-propia/clave.txt');
