'use client';

import { useState } from 'react';

import { resetScreenTips } from './ScreenTip';

/** The guide's button that brings the first-visit screen tips back. */
export function ShowTipsAgain() {
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <button
        type="button"
        onClick={() => {
          resetScreenTips();
          setDone(true);
        }}
        className="inline-flex min-h-11 items-center rounded-full bg-black px-5 text-sm font-semibold text-white transition hover:bg-black/80 active:scale-95"
      >
        Show the screen tips again
      </button>
      <p role="status" className="text-sm font-semibold text-[#145c3d]">
        {done ? 'Done. Each screen shows its tip again the next time it’s opened.' : ''}
      </p>
    </div>
  );
}
