import type { DayCompletion } from '@/lib/types/todo';

function isFullyDone(day: DayCompletion): boolean {
  return day.completed === day.total;
}

/**
 * The to-do streak. Only days that had to-dos count:
 *
 * - a day with every to-do ticked adds 1;
 * - a day with a to-do left unticked ends the run;
 * - a day with nothing on it is passed over: it neither adds to the streak
 *   nor breaks it (there was nothing to do).
 *
 * currentStreak: the run that reaches the latest day with to-dos, up to today.
 * Today, if it isn't all ticked yet, doesn't break it — the day isn't over —
 * so counting starts from the day before.
 *
 * longestStreak: the longest such run anywhere in the history.
 */
export function computeStreaks(days: DayCompletion[], todayKey: string) {
  const withTasks = days
    .filter((d) => d.total > 0 && d.date <= todayKey)
    .sort((a, b) => a.date.localeCompare(b.date));

  // Newest first; an unfinished today is still in progress.
  const newestFirst = [...withTasks].reverse();
  if (newestFirst[0]?.date === todayKey && !isFullyDone(newestFirst[0])) newestFirst.shift();
  let currentStreak = 0;
  for (const day of newestFirst) {
    if (!isFullyDone(day)) break;
    currentStreak++;
  }

  let longestStreak = 0;
  let running = 0;
  for (const day of withTasks) {
    running = isFullyDone(day) ? running + 1 : 0;
    longestStreak = Math.max(longestStreak, running);
  }

  return { currentStreak, longestStreak };
}
