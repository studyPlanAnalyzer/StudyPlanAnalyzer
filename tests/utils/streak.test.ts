import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { computeStreaks, dayCompletions, sessionDone } from '@/lib/utils/streak';

const done = (date: string, total = 1) => ({ date, total, completed: total });
const open = (date: string) => ({ date, total: 2, completed: 1 });

describe('to-do streak', () => {
  test('a day with nothing to do neither breaks nor adds to the streak', () => {
    // Fri done, Sat nothing, Sun done; seen on Monday.
    const s = computeStreaks([done('2026-11-27'), done('2026-11-29')], '2026-11-30');
    assert.deepEqual(s, { currentStreak: 2, longestStreak: 2 });
  });

  test('several empty days in a row are passed over too', () => {
    const s = computeStreaks([done('2026-11-20'), done('2026-11-21'), done('2026-11-29')], '2026-12-01');
    assert.deepEqual(s, { currentStreak: 3, longestStreak: 3 });
  });

  test('a day with a to-do left unticked ends the run', () => {
    const s = computeStreaks([done('2026-11-26'), done('2026-11-27'), open('2026-11-28'), done('2026-11-29')], '2026-11-30');
    assert.deepEqual(s, { currentStreak: 1, longestStreak: 2 });
  });

  test('today changes nothing until it is over: unfinished does not break, finished does not add', () => {
    const before = [done('2026-11-27'), done('2026-11-28')];
    assert.deepEqual(computeStreaks([...before, open('2026-11-29')], '2026-11-29'), { currentStreak: 2, longestStreak: 2 });
    assert.deepEqual(computeStreaks([...before, done('2026-11-29')], '2026-11-29'), { currentStreak: 2, longestStreak: 2 });
    // The next morning it counts.
    assert.deepEqual(computeStreaks([...before, done('2026-11-29')], '2026-11-30'), { currentStreak: 3, longestStreak: 3 });
    assert.deepEqual(computeStreaks([...before, open('2026-11-29')], '2026-11-30'), { currentStreak: 0, longestStreak: 2 });
  });

  test('a new child shows 0 on its first day, even with everything done', () => {
    assert.deepEqual(computeStreaks([done('2026-12-11')], '2026-12-11'), { currentStreak: 0, longestStreak: 0 });
    assert.deepEqual(computeStreaks([done('2026-12-11')], '2026-12-12'), { currentStreak: 1, longestStreak: 1 });
  });

  test('an unfinished yesterday does break it', () => {
    const s = computeStreaks([done('2026-11-27'), open('2026-11-28')], '2026-11-29');
    assert.deepEqual(s, { currentStreak: 0, longestStreak: 1 });
  });

  test('days with no to-dos listed as 0 of 0 are passed over', () => {
    const s = computeStreaks([done('2026-11-27'), { date: '2026-11-28', total: 0, completed: 0 }, done('2026-11-29')], '2026-11-30');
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

describe('streak with study sessions', () => {
  const todo = (date: string, done: boolean) => ({ date, done });
  const ses = (date: string, done: boolean) => ({ date, done });

  test('a skipped session breaks the streak even when the to-dos are ticked', () => {
    // Fri: to-dos ticked, no sessions. Sat: to-do ticked, one session skipped.
    const days = dayCompletions(
      [todo('2026-11-27', true), todo('2026-11-27', true), todo('2026-11-28', true)],
      [ses('2026-11-28', true), ses('2026-11-28', true), ses('2026-11-28', false)],
    );
    // On Saturday only Friday counts: Saturday isn't over.
    assert.equal(computeStreaks(days, '2026-11-28').currentStreak, 1);
    // On Sunday Saturday is over, and it wasn't complete.
    assert.deepEqual(computeStreaks(days, '2026-11-29'), { currentStreak: 0, longestStreak: 1 });
  });

  test('a day with only sessions counts when they are all done', () => {
    const days = dayCompletions([], [ses('2026-11-28', true), ses('2026-11-29', true)]);
    assert.equal(computeStreaks(days, '2026-11-30').currentStreak, 2);
  });

  test('a day with neither to-dos nor sessions is passed over', () => {
    const days = dayCompletions([todo('2026-11-27', true)], [ses('2026-11-29', true)]);
    assert.deepEqual(computeStreaks(days, '2026-11-30'), { currentStreak: 2, longestStreak: 2 });
  });

  test('an unticked to-do breaks it even when every session was done', () => {
    const days = dayCompletions([todo('2026-11-28', false)], [ses('2026-11-28', true)]);
    assert.equal(computeStreaks(days, '2026-11-29').currentStreak, 0);
  });

  test('sessionDone: completed and partly completed count, skipped and planned do not', () => {
    assert.deepEqual(['completed', 'partly_completed', 'skipped', 'planned'].map(sessionDone), [true, true, false, false]);
  });
});
