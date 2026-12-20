'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

/**
 * The first-visit tip at the top of each main screen. Edit the wording here;
 * `guide` is the section of /guide that explains the screen in full.
 */
export const SCREEN_TIPS = {
  home: {
    title: 'Welcome! This is Home.',
    body: 'Each child has a card here, with buttons for today’s list, the plan and the quiz. New here? Add your child first: it takes about 5 minutes.',
    guide: 'start',
  },
  today: {
    title: 'This is today’s work.',
    body: 'Do the cards from the top. After each one, tap how it went (Again, Hard, Good or Easy), then Mark completed. Anything not done comes back tomorrow.',
    guide: 'today',
  },
  revision: {
    title: 'Weekends are for revision.',
    body: 'Pick any topic from an earlier exam; the ones on top need it most. Tap “I revised this” and say how it went.',
    guide: 'weekends',
  },
  plan: {
    title: 'This is the plan up to the exam.',
    body: 'See this week and what’s coming. It updates by itself when you add topics, log marks or change settings.',
    guide: 'plan',
  },
  quiz: {
    title: 'A short quiz, just for fun.',
    body: 'New questions each day for practice. It isn’t a test and it doesn’t change the study plan.',
    guide: 'quiz',
  },
  settings: {
    title: 'Change the plan’s settings here.',
    body: 'Study days, revision days and the exam date. Saving rebuilds the plan from today; finished sessions are kept.',
    guide: 'settings',
  },
  subjects: {
    title: 'Add what was taught today.',
    body: 'Add each new topic on the day it’s taught, and it’s on tomorrow’s list to learn. Topics from earlier exams go on weekend revision.',
    guide: 'everyday',
  },
  tests: {
    title: 'Log school tests here.',
    body: 'Enter marks for a whole subject or for each topic. Marks help decide what to revise first and show on Analysis.',
    guide: 'tests',
  },
  analysis: {
    title: 'How your child is doing.',
    body: 'Averages, an estimated score and the topics to focus on, worked out from the marks you log.',
    guide: 'analysis',
  },
  reports: {
    title: 'A report every week.',
    body: 'A new report arrives every Sunday evening: time studied, topics getting stronger, and one thing to do next week.',
    guide: 'reports',
  },
} as const;

export type ScreenTipId = keyof typeof SCREEN_TIPS;

const KEY_PREFIX = 'spa-tip-dismissed:';

/** Brings every tip back on this device (the guide's "Show tips again"). */
export function resetScreenTips() {
  try {
    for (const id of Object.keys(SCREEN_TIPS)) localStorage.removeItem(KEY_PREFIX + id);
  } catch {
    // Storage blocked (private mode): tips simply keep showing.
  }
}

/**
 * Shown until "Got it" is tapped, then never again on this device. Reads
 * storage after mount, so the server render and the first client render
 * match (both render nothing).
 */
export function ScreenTip({ id, className = 'mb-6' }: { id: ScreenTipId; className?: string }) {
  const [show, setShow] = useState(false);
  const tip = SCREEN_TIPS[id];

  useEffect(() => {
    try {
      setShow(localStorage.getItem(KEY_PREFIX + id) === null);
    } catch {
      setShow(true);
    }
  }, [id]);

  if (!show) return null;

  function dismiss() {
    setShow(false);
    try {
      localStorage.setItem(KEY_PREFIX + id, '1');
    } catch {
      // Storage blocked: hidden for this visit only.
    }
  }

  return (
    <aside
      aria-label={`Tip: ${tip.title}`}
      className={`flex gap-3 rounded-[26px] border border-[#c9cdf7] bg-[#EEF0FF] p-5 sm:gap-4 sm:p-6 ${className}`}
    >
      <span aria-hidden="true" className="text-xl leading-7">
        💡
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-base font-bold leading-7 text-black">{tip.title}</p>
        <p className="mt-1 text-sm leading-6 text-black/80 sm:text-base sm:leading-7">{tip.body}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex min-h-11 items-center rounded-full bg-black px-5 text-sm font-semibold text-white transition hover:bg-black/80 active:scale-95"
          >
            Got it
          </button>
          <Link
            href={`/guide#${tip.guide}`}
            className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
          >
            Read more in the guide
          </Link>
        </div>
      </div>
    </aside>
  );
}
