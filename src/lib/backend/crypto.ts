// Password hashing built on the Web Crypto API.
//
// PBKDF2 with a per user salt, so two people who pick the same password still
// end up with different hashes and the stored value is useless on its own.
// The iteration count follows the OWASP guidance for PBKDF2-SHA256.

const ITERATIONS = 210_000;
const SALT_BYTES = 16;
const KEY_BITS = 256;

export interface PasswordRecord {
  algorithm: 'PBKDF2-SHA256';
  iterations: number;
  salt: string;
  hash: string;
}

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));

const fromBase64 = (value: string) =>
  Uint8Array.from(atob(value), (char) => char.charCodeAt(0));

export const randomToken = (bytes = 32) =>
  toBase64(crypto.getRandomValues(new Uint8Array(bytes)))
    .replace(/[+/=]/g, '')
    .slice(0, bytes);

const derive = async (password: string, salt: Uint8Array, iterations: number) => {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );

  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    material,
    KEY_BITS,
  );

  return new Uint8Array(bits);
};

export const hashPassword = async (password: string): Promise<PasswordRecord> => {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const hash = await derive(password, salt, ITERATIONS);

  return {
    algorithm: 'PBKDF2-SHA256',
    iterations: ITERATIONS,
    salt: toBase64(salt),
    hash: toBase64(hash),
  };
};

// Compares every byte even after a mismatch, so the time taken does not leak
// how much of the hash was correct.
const equalInConstantTime = (a: Uint8Array, b: Uint8Array) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
};

export const verifyPassword = async (password: string, record: PasswordRecord) => {
  const candidate = await derive(password, fromBase64(record.salt), record.iterations);
  return equalInConstantTime(candidate, fromBase64(record.hash));
};
