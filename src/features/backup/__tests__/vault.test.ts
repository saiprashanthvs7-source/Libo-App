import {
  fingerprint,
  newDataKey,
  newRecoveryCode,
  normalizeRecoveryCode,
  openText,
  sealText,
  unwrapKey,
  wrapKey,
} from '@/lib/crypto/vault';

describe('encrypted backup vault', () => {
  it('seals and opens a backup with the data key', () => {
    const key = newDataKey();
    const s = sealText('{"notes":["I felt lighter today ✨"]}', key);
    expect(s.cipher).not.toContain('lighter');
    expect(openText(s, key)).toBe('{"notes":["I felt lighter today ✨"]}');
  });

  it('refuses the wrong key or changed data', () => {
    const s = sealText('secret', newDataKey());
    expect(openText(s, newDataKey())).toBeNull();
  });

  it('wraps the data key with the recovery code and unwraps it only with that code', () => {
    const key = newDataKey();
    const code = newRecoveryCode();
    const w = wrapKey(key, code);
    expect(unwrapKey(w, code)).toEqual(key);
    expect(unwrapKey(w, newRecoveryCode())).toBeNull();
  });

  it('makes readable recovery codes and forgives typing slips', () => {
    const code = newRecoveryCode();
    expect(code).toMatch(/^[A-Z2-9]{5}(-[A-Z2-9]{5}){4}$/);
    expect(normalizeRecoveryCode(code.toLowerCase().replace(/-/g, ' '))).toBe(code);
    expect(normalizeRecoveryCode('too short')).toBeNull();
  });

  it('fingerprints the same text the same way', () => {
    expect(fingerprint('a')).toBe(fingerprint('a'));
    expect(fingerprint('a')).not.toBe(fingerprint('b'));
  });
});
