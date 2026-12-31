import nacl from 'tweetnacl';
import { decodeBase64, decodeUTF8, encodeBase64, encodeUTF8 } from 'tweetnacl-util';

/**
 * End-to-end encryption for Libo's backups. Everything here runs on the phone; the
 * server only ever sees the sealed results.
 *
 * - Each account has one random 32-byte data key. Notes are sealed with it using
 *   XSalsa20-Poly1305 (`nacl.secretbox`): private, and tamper-evident.
 * - The data key itself is stored on the server only "wrapped" (sealed) by a key made
 *   from her recovery code. The code never leaves her phone, so we can't unwrap it.
 * - The recovery code is 25 random characters (about 125 bits), so a single SHA-512
 *   with a random salt is enough to turn it into a key: it can't be guessed.
 */

export type Sealed = { cipher: string; nonce: string };
export type WrappedKey = { wrapped: string; nonce: string; salt: string; version: 1 };

/** No 0/O, 1/I/L, so a code copied by hand still works. */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_GROUPS = 5;
const GROUP_LEN = 5;

export function randomBytes(n: number): Uint8Array {
  return nacl.randomBytes(n);
}

export function newDataKey(): Uint8Array {
  return randomBytes(nacl.secretbox.keyLength);
}

export function keyToString(key: Uint8Array): string {
  return encodeBase64(key);
}

export function keyFromString(s: string): Uint8Array {
  const k = decodeBase64(s);
  if (k.length !== nacl.secretbox.keyLength) throw new Error('bad-key');
  return k;
}

/** e.g. "K7QPM-ZD4HX-29WRT-NBV3A-6YJEC" */
export function newRecoveryCode(): string {
  const groups: string[] = [];
  for (let g = 0; g < CODE_GROUPS; g++) {
    let s = '';
    // rejection sampling keeps every character equally likely
    while (s.length < GROUP_LEN) {
      const b = randomBytes(1)[0]!;
      if (b < 248) s += ALPHABET[b % ALPHABET.length];
    }
    groups.push(s);
  }
  return groups.join('-');
}

/** Accepts lower case, spaces and missing dashes. Returns null if it can't be a code. */
export function normalizeRecoveryCode(input: string): string | null {
  const cleaned = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleaned.length !== CODE_GROUPS * GROUP_LEN) return null;
  if (![...cleaned].every((c) => ALPHABET.includes(c))) return null;
  const parts: string[] = [];
  for (let i = 0; i < cleaned.length; i += GROUP_LEN) parts.push(cleaned.slice(i, i + GROUP_LEN));
  return parts.join('-');
}

function codeKey(code: string, salt: Uint8Array): Uint8Array {
  const c = decodeUTF8(code);
  const input = new Uint8Array(salt.length + c.length);
  input.set(salt, 0);
  input.set(c, salt.length);
  return nacl.hash(input).slice(0, nacl.secretbox.keyLength);
}

export function wrapKey(dataKey: Uint8Array, recoveryCode: string): WrappedKey {
  const salt = randomBytes(16);
  const nonce = randomBytes(nacl.secretbox.nonceLength);
  const wrapped = nacl.secretbox(dataKey, nonce, codeKey(recoveryCode, salt));
  return {
    wrapped: encodeBase64(wrapped),
    nonce: encodeBase64(nonce),
    salt: encodeBase64(salt),
    version: 1,
  };
}

/** Returns null when the code is wrong (the seal won't open). */
export function unwrapKey(w: Pick<WrappedKey, 'wrapped' | 'nonce' | 'salt'>, recoveryCode: string) {
  const key = nacl.secretbox.open(
    decodeBase64(w.wrapped),
    decodeBase64(w.nonce),
    codeKey(recoveryCode, decodeBase64(w.salt)),
  );
  return key ?? null;
}

export function sealText(text: string, key: Uint8Array): Sealed {
  const nonce = randomBytes(nacl.secretbox.nonceLength);
  return {
    cipher: encodeBase64(nacl.secretbox(decodeUTF8(text), nonce, key)),
    nonce: encodeBase64(nonce),
  };
}

/** Returns null if the data was changed or the key is wrong. */
export function openText(s: Sealed, key: Uint8Array): string | null {
  const out = nacl.secretbox.open(decodeBase64(s.cipher), decodeBase64(s.nonce), key);
  return out ? encodeUTF8(out) : null;
}

/** Short fingerprint, to skip uploading a backup that hasn't changed. */
export function fingerprint(text: string): string {
  return encodeBase64(nacl.hash(decodeUTF8(text)).slice(0, 16));
}
