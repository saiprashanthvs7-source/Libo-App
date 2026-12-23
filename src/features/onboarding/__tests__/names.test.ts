import { shuffleName, SUGGESTED_NAMES } from '../model/names';

describe('shuffleName', () => {
  it('always offers a different suggested name', () => {
    for (const name of SUGGESTED_NAMES) {
      for (const r of [0, 0.3, 0.6, 0.999]) {
        const next = shuffleName(name, r);
        expect(next).not.toBe(name);
        expect(SUGGESTED_NAMES).toContain(next);
      }
    }
  });
});
