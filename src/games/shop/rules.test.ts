import { describe, expect, it } from 'vitest';
import {
  createChallenge, helpHint, ITEMS, LEVELS, money, offersHelp, typedPence,
  type LevelId, type Random,
} from './rules';

/** A small seeded generator, so a failure can be reproduced. */
function seeded(seed: number): Random {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const levels = Object.keys(LEVELS) as LevelId[];
const expected = {
  easy: { min: 1, max: 10, step: 1, kinds: [2, 3], quantity: 2 },
  medium: { min: 2, max: 20, step: 1, kinds: [3], quantity: 3 },
  hard: { min: 10, max: 100, step: 5, kinds: [3, 4], quantity: 3 },
};

describe.each(levels)('%s challenges', (level) => {
  const challenges = Array.from({ length: 2000 }, (_, seed) => createChallenge(level, 1, seeded(seed)));
  const { min, max, step, kinds, quantity } = expected[level];

  it('prices every item within the range', () => {
    const prices = challenges.flatMap((c) => ITEMS.map((item) => c.prices[item.id]));
    expect(prices.every((p) => p >= min && p <= max && p % step === 0)).toBe(true);
    expect(Math.min(...prices)).toBe(min);
    expect(Math.max(...prices)).toBe(max);
  });

  it('asks for the right number of things, with at least one repeated', () => {
    for (const { want } of challenges) {
      const counts = Object.values(want);
      expect(kinds).toContain(counts.length);
      expect(counts.every((n) => n >= 1 && n <= quantity)).toBe(true);
      expect(counts.some((n) => n > 1)).toBe(true);
    }
  });

  it('has a purse that can pay every possible total exactly', () => {
    const payable = new Set([0]);
    for (const [coin, count] of LEVELS[level].purse) {
      for (const amount of [...payable]) {
        for (let n = 1; n <= count; n++) payable.add(amount + n * coin);
      }
    }
    const largest = Math.max(...kinds) * quantity * max;
    for (let total = step; total <= largest; total += step) expect(payable.has(total), `${total}p`).toBe(true);
  });
});

describe('money', () => {
  it('shows pence below a pound and pounds from there up', () => {
    expect([money(5), money(99), money(100), money(350)]).toEqual(['5p', '99p', '£1.00', '£3.50']);
  });

  it('reads the pounds and pence boxes', () => {
    expect([typedPence('', '5'), typedPence('3', '50'), typedPence('1', '')]).toEqual([5, 350, 100]);
  });
});

it('offers help after every third wrong guess', () => {
  expect([1, 2, 3, 4, 5, 6, 9].filter(offersHelp)).toEqual([3, 6, 9]);
});

it('hints at the method without giving the answer', () => {
  expect(helpHint({ a: 170, b: 180 })).toBe('Pounds first: 1 + 1. Then pence: 70 + 80. 100p makes another pound!');
  expect(helpHint({ a: 15, b: 20 })).toBe('Pounds first: 0 + 0. Then pence: 15 + 20.');
});
