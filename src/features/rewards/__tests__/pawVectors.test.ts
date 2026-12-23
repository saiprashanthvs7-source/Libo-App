import { PAW_VECTORS } from '../model/pawVectors';
import { PAWS } from '../model/paws';

describe('paw vectors', () => {
  it('has a vector for every paw, with toe beans to animate', () => {
    for (const paw of PAWS) {
      const v = PAW_VECTORS[paw.image];
      expect(v).toBeDefined();
      expect(v.paths.length).toBeGreaterThan(3);
      expect(v.paths.some((p) => p.role === 'pad')).toBe(true);
      expect(v.viewBox[2]).toBeGreaterThan(0);
      expect(v.viewBox[3]).toBeGreaterThan(0);
    }
  });
});
