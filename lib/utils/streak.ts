import type { DayCompletion } from '@/lib/types/todo';

function isFullyDone(day: DayCompletion): boolean {
  return day.completed === day.total;
}

/** Something on a day's list: a to-do, or a study session on Today. */
export interface DayItem {
  date: string;
  done: boolean;
}

/**
 * A day's to-dos and study sessions together, as one total per day, so a day
 * is complete only when every to-do is ticked AND every session is done.
 * Sessions: the required ones on Today (not optional ones), done meaning
 * completed or partly completed; a skipped or missed one isn't done.
 */
export function dayCompletions(todos: DayItem[], sessions: DayItem[]): DayCompletion[] {
  const byDate = new Map<string, DayCompletion>();
  for (const item of [...todos, ...sessions]) {
    const day = byDate.get(item.date) ?? { date: item.date, total: 0, completed: 0 };
    day.total += 1;
    if (item.done) day.completed += 1;
    byDate.set(item.date, day);
  }
  return Array.from(byDate.values());
}

/** Whether a study session counts as done for the streak. */
export function sessionDone(status: string): boolean {
  return status === 'completed' || status === 'partly_completed';
}

/**
 * The streak, over days built by dayCompletions. Only days with something
 * on them count:
 *
 * - a day with every to-do ticked and every session done adds 1;
 * - a day with a to-do left unticked, or a session skipped or missed, ends
 *   the run;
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
