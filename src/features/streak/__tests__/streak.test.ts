import { computeStreak, planRestDay } from '../model';

const d = (s: string) => new Date(`${s}T20:00:00`);

describe('streak', () => {
  it('counts consecutive lit days ending today', () => {
    expect(
      computeStreak(['2026-12-20', '2026-12-21', '2026-12-22'], [], d('2026-12-22')),
    ).toMatchObject({ current: 3, todayLit: true, atRisk: false });
  });

  it('keeps the streak alive (at risk) until tonight', () => {
    expect(computeStreak(['2026-12-20', '2026-12-21'], [], d('2026-12-22'))).toMatchObject({
      current: 2,
      atRisk: true,
    });
  });

  it('lets a rest day bridge one missed day', () => {
    const lit = ['2026-12-19', '2026-12-20'];
    const rest = planRestDay(lit, [], d('2026-12-22'));
    expect(rest).toBe('2026-12-21');
    expect(computeStreak(lit, [rest!], d('2026-12-22')).current).toBe(2);
  });

  it('allows only one rest day per week', () => {
    expect(planRestDay(['2026-12-17'], ['2026-12-16'], d('2026-12-19'))).toBeNull();
  });
});
