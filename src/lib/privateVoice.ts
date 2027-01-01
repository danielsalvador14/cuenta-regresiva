import encryptedUrl from '../assets/voz-privada.bin?url';

// Deben coincidir con scripts/cifrar-voz.mjs.
const ITERATIONS = 600_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;

export class WrongPassphraseError extends Error {}

/** Descarga y descifra la voz privada: nombre → MP3. Todo ocurre en el navegador. */
export async function decryptPrivateVoice(passphrase: string): Promise<Map<string, ArrayBuffer>> {
  const response = await fetch(encryptedUrl);
  if (!response.ok) throw new Error('No se pudo cargar la voz privada');
  const bytes = new Uint8Array(await response.arrayBuffer());
  const salt = bytes.slice(0, SALT_BYTES);
  const iv = bytes.slice(SALT_BYTES, SALT_BYTES + IV_BYTES);

  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase.trim()), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, bytes.slice(SALT_BYTES + IV_BYTES));
  } catch {
    // AES-GCM autentica los datos: con otra clave falla en vez de devolver basura.
    throw new WrongPassphraseError('Clave incorrecta');
  }

  const files: unknown = JSON.parse(new TextDecoder().decode(plain));
  if (typeof files !== 'object' || files === null) throw new Error('Voz privada con formato inválido');
  const result = new Map<string, ArrayBuffer>();
  for (const [name, base64] of Object.entries(files)) {
    if (typeof base64 !== 'string') throw new Error('Voz privada con formato inválido');
    result.set(name, Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)).buffer);
  }
  return result;
}
