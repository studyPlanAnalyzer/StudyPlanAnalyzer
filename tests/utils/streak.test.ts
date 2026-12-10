import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { computeStreaks } from '@/lib/utils/streak';

const done = (date: string, total = 1) => ({ date, total, completed: total });
const open = (date: string) => ({ date, total: 2, completed: 1 });

describe('to-do streak', () => {
  test('a day with nothing to do neither breaks nor adds to the streak', () => {
    // Fri done, Sat nothing, Sun done.
    const s = computeStreaks([done('2026-11-27'), done('2026-11-29')], '2026-11-29');
    assert.deepEqual(s, { currentStreak: 2, longestStreak: 2 });
  });

  test('several empty days in a row are passed over too', () => {
    const s = computeStreaks([done('2026-11-20'), done('2026-11-21'), done('2026-11-29')], '2026-12-01');
    assert.deepEqual(s, { currentStreak: 3, longestStreak: 3 });
  });

  test('a day with a to-do left unticked ends the run', () => {
    const s = computeStreaks([done('2026-11-26'), done('2026-11-27'), open('2026-11-28'), done('2026-11-29')], '2026-11-29');
    assert.deepEqual(s, { currentStreak: 1, longestStreak: 2 });
  });

  test('an unfinished today does not break the streak yet', () => {
    const s = computeStreaks([done('2026-11-27'), done('2026-11-28'), open('2026-11-29')], '2026-11-29');
    assert.deepEqual(s, { currentStreak: 2, longestStreak: 2 });
  });

  test('an unfinished yesterday does break it', () => {
    const s = computeStreaks([done('2026-11-27'), open('2026-11-28')], '2026-11-29');
    assert.deepEqual(s, { currentStreak: 0, longestStreak: 1 });
  });

  test('days with no to-dos listed as 0 of 0 are passed over', () => {
    const s = computeStreaks([done('2026-11-27'), { date: '2026-11-28', total: 0, completed: 0 }, done('2026-11-29')], '2026-11-29');
    assert.deepEqual(s, { currentStreak: 2, longestStreak: 2 });
  });

  test('to-dos dated after today are left out', () => {
    const s = computeStreaks([done('2026-11-28'), open('2026-11-30')], '2026-11-29');
    assert.deepEqual(s, { currentStreak: 1, longestStreak: 1 });
  });

  test('no to-dos at all: no streak', () => {
    assert.deepEqual(computeStreaks([], '2026-11-29'), { currentStreak: 0, longestStreak: 0 });
  });
});
