// Pictures of the app for the landing page, drawn in HTML rather than
// screenshots so they stay sharp and match the real app's colours. The
// children and topics in them are made up.

/**
 * The Today page inside a laptop. Everything on the screen is sized in em,
 * and the screen's font size follows its own width (cqw), so the whole
 * picture scales as one at any width.
 */
export function LaptopPreview({ label }: { label: string }) {
  return (
    <figure className="m-0 w-full" aria-label={label} role="img">
      {/* Lid */}
      <div className="rounded-t-[18px] bg-[#1d1c1b] p-[2.2%] pb-[2.6%] shadow-[0_30px_60px_rgba(0,0,0,0.18)]">
        <div className="@container aspect-[16/10] overflow-hidden rounded-[6px] bg-[#FAF9F6]">
          <div aria-hidden="true" className="h-full" style={{ fontSize: '1.55cqw' }}>
            <TodayScreen />
          </div>
        </div>
      </div>
      {/* Base */}
      <div className="relative -left-[6%] h-[14px] w-[112%] rounded-b-[14px] bg-gradient-to-b from-[#d9d6d1] to-[#b9b5ae] sm:h-[18px]">
        <div className="absolute left-1/2 top-0 h-[40%] w-[16%] -translate-x-1/2 rounded-b-[8px] bg-[#a8a49d]" />
      </div>
    </figure>
  );
}

function TodayScreen() {
  return (
    <div className="flex h-full flex-col">
      {/* App bar */}
      <div className="flex items-center justify-between border-b border-black/5 bg-white px-[1.6em] py-[0.7em]">
        <div className="flex items-center gap-[0.6em]">
          <span className="h-[1.6em] w-[1.6em] rounded-full bg-[#F7CC46]" />
          <span className="font-bold">Aarav · Grade 8</span>
        </div>
        <div className="flex gap-[0.5em]">
          <span className="rounded-full bg-[#F0EFED] px-[0.9em] py-[0.25em] font-semibold">Plan</span>
          <span className="rounded-full bg-[#F0EFED] px-[0.9em] py-[0.25em] font-semibold">Menu</span>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-[1.45fr_1fr] gap-[1.2em] overflow-hidden p-[1.4em]">
        {/* Sessions */}
        <div className="flex min-w-0 flex-col gap-[0.8em]">
          <div>
            <p className="text-[2em] font-extrabold leading-none tracking-tight">Today.</p>
            <p className="mt-[0.3em] font-semibold text-black/55">Saturday, December 12 · 1 of 3 topics done</p>
          </div>

          <SessionTile
            colour="bg-[#F7CC46]"
            kind="Learn"
            subject="Science"
            topic="Atoms"
            minutes={30}
            footer={<span className="font-bold">✓ Completed · rated Good</span>}
          />
          <SessionTile
            colour="bg-[#9DDFC2]"
            kind="Review"
            subject="Maths"
            topic="Algebra"
            minutes={25}
            badge="Needs practice"
            footer={
              <div className="flex gap-[0.35em]">
                {['Again', 'Hard', 'Good', 'Easy'].map((r) => (
                  <span
                    key={r}
                    className={`rounded-full px-[0.8em] py-[0.2em] font-bold ${r === 'Good' ? 'bg-black text-white' : 'bg-white/70'}`}
                  >
                    {r}
                  </span>
                ))}
              </div>
            }
          />
          <SessionTile colour="bg-[#A5A9F0]" kind="Review" subject="English" topic="Tenses" minutes={20} />
        </div>

        {/* To-dos and streak */}
        <div className="flex min-w-0 flex-col gap-[0.8em] rounded-[1.2em] bg-white p-[1em] shadow-[0_0.6em_1.4em_rgba(0,0,0,0.06)]">
          <div className="flex items-center justify-between">
            <span className="font-extrabold">To-dos</span>
            <span className="rounded-full bg-[#F7CC46] px-[0.7em] py-[0.15em] font-bold">🔥 4-day streak</span>
          </div>
          <div className="flex gap-[0.3em]">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-[0.2em]">
                <span
                  className={`h-[1.3em] w-full rounded-[0.4em] ${i < 2 ? 'bg-[#F0EFED]' : i < 6 ? 'bg-[#9DDFC2]' : 'bg-[#F7CC46]'}`}
                />
                <span className="text-[0.8em] font-bold text-black/45">{d}</span>
              </div>
            ))}
          </div>
          {[
            ['Pack school bag', true],
            ['Read chapter 4', true],
            ['Finish Maths homework', false],
          ].map(([t, done]) => (
            <div key={t as string} className="flex items-center gap-[0.5em] rounded-[0.7em] bg-[#F0EFED] px-[0.7em] py-[0.45em]">
              <span
                className={`flex h-[1.1em] w-[1.1em] shrink-0 items-center justify-center rounded-[0.3em] text-[0.8em] ${done ? 'bg-black text-white' : 'border border-black/30 bg-white'}`}
              >
                {done ? '✓' : ''}
              </span>
              <span className={done ? 'text-black/50 line-through' : 'font-semibold'}>{t}</span>
            </div>
          ))}
          <p className="mt-auto rounded-[0.8em] bg-[#FCE9B9] p-[0.7em] font-semibold leading-snug">
            Was anything new taught today? Add it, and it&apos;s on tomorrow&apos;s list.
          </p>
        </div>
      </div>
    </div>
  );
}

function SessionTile({
  colour,
  kind,
  subject,
  topic,
  minutes,
  badge,
  footer,
}: {
  colour: string;
  kind: string;
  subject: string;
  topic: string;
  minutes: number;
  badge?: string;
  footer?: React.ReactNode;
}) {
  return (
    <div className={`rounded-[1.1em] border-[0.25em] border-white p-[0.8em] shadow-[0_0.4em_0.9em_rgba(0,0,0,0.1)] ${colour}`}>
      <div className="flex items-center justify-between gap-[0.5em]">
        <div className="flex items-center gap-[0.4em]">
          <span className="rounded-full bg-white/60 px-[0.7em] py-[0.15em] font-bold">{kind}</span>
          {badge && <span className="rounded-full bg-black px-[0.7em] py-[0.15em] font-bold text-white">{badge}</span>}
        </div>
        <span className="rounded-full bg-white/60 px-[0.7em] py-[0.15em] font-bold">{minutes} min</span>
      </div>
      <p className="mt-[0.4em] text-[1.35em] font-extrabold leading-tight tracking-tight">{topic}</p>
      <p className="font-semibold text-black/60">{subject}</p>
      {footer && <div className="mt-[0.5em]">{footer}</div>}
    </div>
  );
}

/** Small pictures for the product cards. */
export function MiniToday() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2 text-[13px]">
      {[
        ['Learn', 'Atoms', '30 min', 'bg-[#F7CC46]'],
        ['Review', 'Algebra', '25 min', 'bg-[#9DDFC2]'],
        ['Review', 'Tenses', '20 min', 'bg-[#A5A9F0]'],
      ].map(([k, t, m, c]) => (
        <div key={t} className={`flex items-center justify-between rounded-[14px] border-[3px] border-white px-3 py-2 shadow-[0_4px_10px_rgba(0,0,0,0.08)] ${c}`}>
          <span>
            <span className="mr-2 rounded-full bg-white/60 px-2 py-0.5 text-[11px] font-bold">{k}</span>
            <span className="font-extrabold">{t}</span>
          </span>
          <span className="text-[11px] font-bold">{m}</span>
        </div>
      ))}
    </div>
  );
}

export function MiniRevise() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2 text-[13px]">
      {[
        ['Needs it most', 'Trigonometry · Algebra', 'bg-[#F2A99F]'],
        ['Not yet revised', 'Statistics · Physics', 'bg-[#FCE9B9]'],
        ['Known well', 'Geometry · Biology', 'bg-[#DDF3E8]'],
      ].map(([h, t, c]) => (
        <div key={h} className={`rounded-[14px] px-3 py-2 ${c}`}>
          <p className="text-[11px] font-bold uppercase tracking-wide">{h}</p>
          <p className="font-semibold">{t}</p>
        </div>
      ))}
    </div>
  );
}

export function MiniReport() {
  const bars = [60, 85, 40, 95, 70, 30, 80];
  return (
    <div aria-hidden="true" className="rounded-[14px] bg-[#F0EFED] p-3 text-[13px]">
      <div className="flex items-baseline justify-between">
        <span className="font-extrabold">This week</span>
        <span className="text-[11px] font-bold text-black/55">3 h 20 min · 14 topics done</span>
      </div>
      <div className="mt-3 flex h-16 items-end gap-1.5">
        {bars.map((h, i) => (
          <span key={i} className="flex-1 rounded-t-[6px] bg-[#A5A9F0]" style={{ height: `${h}%` }} />
        ))}
      </div>
      <p className="mt-2 text-[12px] font-semibold">Focus next: Algebra, Tenses</p>
    </div>
  );
}
