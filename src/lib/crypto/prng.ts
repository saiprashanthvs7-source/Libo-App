import { getRandomBytes } from 'expo-crypto';
import nacl from 'tweetnacl';

let ready = false;

/**
 * tweetnacl needs a secure random source. React Native has no `crypto.getRandomValues`
 * by default, so we give it the platform's secure generator through expo-crypto.
 */
export function ensureSecureRandom() {
  if (ready) return;
  nacl.setPRNG((x, n) => {
    const b = getRandomBytes(n);
    for (let i = 0; i < n; i++) x[i] = b[i]!;
  });
  ready = true;
}
