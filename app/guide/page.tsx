import type { Metadata } from 'next';
import Link from 'next/link';

import { ShowTipsAgain } from '@/components/help/ShowTipsAgain';
import { SiteFooter, SiteHeader, focusRing } from '@/components/landing/site';
import { InstallGuideButton } from '@/components/pwa/InstallGuideButton';
import { buttonClass } from '@/components/ui/Button';
import { GRACE_DAYS, PLANS } from '@/lib/billing/config';
import { MASTERED_MAX_INTERVAL_DAYS, MASTERY_EASY_STREAK } from '@/lib/utils/spaced-repetition';

export const metadata: Metadata = {
  title: 'How to use the app | StudyPlan Analyzer',
  description:
    'A step-by-step guide for parents: adding your child, the daily list, ratings, weekend revision, tests, reports and payments.',
};

// Each section's id is what the screen tips link to (components/help/ScreenTip.tsx).
const CONTENTS: [id: string, title: string][] = [
  ['start', 'Getting started'],
  ['tabs', 'Finding your way around'],
  ['everyday', 'The everyday routine'],
  ['today', 'The Today screen'],
  ['ratings', 'Again, Hard, Good or Easy?'],
  ['weekends', 'Weekends: revision days'],
  ['plan', 'The Plan tab'],
  ['quiz', 'The Quiz tab'],
  ['tests', 'Logging tests and marks'],
  ['analysis', 'Analysis'],
  ['reports', 'Weekly reports'],
  ['new-exam', 'When an exam is over'],
  ['settings', 'The You tab: settings'],
  ['paying', 'Paying and your account'],
  ['install', 'Putting the app on your phone'],
  ['parent-tips', 'Tips for parents'],
];

const h2 = 'scroll-mt-24 text-xl font-extrabold tracking-tight text-black sm:text-2xl';
const h3 = 'mt-5 text-base font-bold text-black';
const p = 'mt-2';
const list = 'mt-2 flex list-disc flex-col gap-1.5 pl-5';
const steps = 'mt-2 flex list-decimal flex-col gap-1.5 pl-5';
const link = `font-semibold text-black underline underline-offset-4 ${focusRing}`;

const RATINGS = [
  {
    label: 'Again',
    tone: 'bg-red-100 text-red-700',
    meaning: 'Forgot most of it.',
    next: 'It comes back on the next study day, and its gaps start again from the beginning.',
  },
  {
    label: 'Hard',
    tone: 'bg-orange-100 text-orange-700',
    meaning: 'Remembered it, but it was a struggle.',
    next: 'It counts as remembered, but it will come back more often from now on.',
  },
  {
    label: 'Good',
    tone: 'bg-green-100 text-green-700',
    meaning: 'Remembered it with a little thought.',
    next: 'The gap grows: the next day, then about a week later, then longer each time.',
  },
  {
    label: 'Easy',
    tone: 'bg-emerald-100 text-emerald-700',
    meaning: 'Knew it straight away.',
    next: 'The gaps grow fastest.',
  },
];

const TABS = [
  { icon: '▦', label: 'Home', what: 'All your children, each on a card.' },
  { icon: '＋', label: 'Plan', what: 'The whole plan up to the exam.' },
  { icon: 'ϟ', label: 'Today', what: 'Today’s list and to-dos. The screen your child uses most.' },
  { icon: '◧', label: 'Quiz', what: 'A short daily quiz, just for practice.' },
  { icon: '●', label: 'You', what: 'Settings: study days, revision days, exam date.' },
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className={h2}>
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function GuidePage() {
  const monthly = PLANS.monthly;
  const term = PLANS.term;

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FAF9F6] text-black">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[760px] flex-1 px-5 pb-20 pt-12 sm:px-7 sm:pt-16">
        <h1 className="text-[clamp(2rem,7vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.04em]">
          How to use the app
        </h1>
        <p className="mt-4 text-lg leading-8 text-[#3d3a37]">
          A guide for parents. Read the first four parts to get going; the rest you can look up
          when you need it.
        </p>

        {/* The idea in one minute */}
        <section
          aria-labelledby="idea-heading"
          className="mt-8 rounded-[25px] border border-[#F7CC46]/60 bg-[#FCF3D7] p-5 sm:p-7"
        >
          <h2 id="idea-heading" className="text-lg font-bold">
            The idea in one minute
          </h2>
          <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-base leading-7">
            <li>
              Each day, add what was taught at school. The app turns it into a short list for the
              next day.
            </li>
            <li>
              Every topic comes back for a quick review just before it would be forgotten, so it is
              still remembered on exam day.
            </li>
            <li>
              School days are for the daily list. Weekends are for revising topics from earlier
              exams.
            </li>
            <li>
              After each topic, your child says how it went. That decides when it comes back.
            </li>
          </ul>
        </section>

        <nav aria-labelledby="contents-heading" className="mt-8 rounded-[25px] bg-white p-5 shadow-[0_12px_30px_rgba(0,0,0,0.07)] sm:p-7">
          <h2 id="contents-heading" className="text-lg font-bold">
            Contents
          </h2>
          <ol className="mt-3 grid list-decimal gap-x-8 gap-y-1 pl-5 text-base leading-7 sm:grid-cols-2">
            {CONTENTS.map(([id, title]) => (
              <li key={id}>
                <a href={`#${id}`} className={`underline-offset-4 hover:underline ${focusRing}`}>
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="text-base leading-7 text-[#3d3a37]">
          <Section id="start" title="1. Getting started">
            <p className={p}>
              Sign in with your Google account, then tap <b>Add your first child</b>. Setting up
              takes about 5 minutes:
            </p>
            <ol className={steps}>
              <li>
                Your child’s name, grade (4 to 10) and school, and whether they have already had
                exams this year. If not, choose <b>No, new academic session</b>.
              </li>
              <li>
                Revision days. Saturday is always one. Sunday is too, unless your child’s school is
                open on Sundays.
              </li>
              <li>The next exam and its date. The plan runs up to that day.</li>
              <li>Your child’s subjects, with full marks for each.</li>
              <li>
                If there were earlier exams this year: tick the topics studied for them. These come
                back on weekends for revision. You can also add them later.
              </li>
              <li>
                Topics already taught for the next exam, if any. They start over the next few days,
                4 a day. Nothing taught yet? Skip this step.
              </li>
            </ol>
            <p className={p}>
              Then pay for your child (see <a href="#paying" className={link}>Paying</a>). To add
              a brother or sister, tap <b>Add new child</b> on Home.
            </p>
          </Section>

          <Section id="tabs" title="2. Finding your way around">
            <p className={p}>On a phone, the bar at the bottom of the screen has five tabs:</p>
            <ul className="mt-3 flex flex-col gap-2">
              {TABS.map((t) => (
                <li key={t.label} className="flex items-start gap-3 rounded-2xl bg-white px-4 py-3">
                  <span aria-hidden="true" className="w-6 shrink-0 text-center text-xl leading-7 text-black">
                    {t.icon}
                  </span>
                  <span>
                    <b className="text-black">{t.label}</b>: {t.what}
                  </span>
                </li>
              ))}
            </ul>
            <p className={p}>
              Every child’s page also has a <b>menu</b> (☰) at the top right, with all the other
              pages: Subjects &amp; topics, Log a test, Test history, Analysis, Reports, Revise
              earlier topics, New exam cycle and this guide. On a computer, use the menu instead of
              the bottom bar.
            </p>
          </Section>

          <Section id="everyday" title="3. The everyday routine">
            <p className={p}>Two small habits on each school day:</p>
            <h3 className={h3}>Add what was taught today</h3>
            <p className={p}>
              Open the menu, then <b>Subjects &amp; topics</b>. Under the subject, tap{' '}
              <b>Add topic</b>, type the topic (for example “Light” in Science), and tap{' '}
              <b>Save and update plan</b>. Big topics can have sub-topics.
            </p>
            <p className={p}>
              A topic comes onto the list <b>the day after</b> it is added, to learn. The day after
              that, it comes back for its first review. Today also reminds you: “Was anything new
              taught today?”
            </p>
            <h3 className={h3}>Work through Today’s list</h3>
            <p className={p}>
              Your child opens <b>Today</b>, studies each topic on the list, and rates how it went.
              On most days that is just a few topics.
            </p>
          </Section>

          <Section id="today" title="4. The Today screen">
            <p className={p}>From top to bottom:</p>
            <ul className={list}>
              <li>
                <b>Today’s to-dos</b>: your child’s own tasks, like homework or packing the school
                bag. Type one in, tap Add, and tick it when done.
              </li>
              <li>
                <b>The streak</b> (🔥) counts days in a row when every to-do was ticked and every
                topic on the list was done. It updates overnight. A day with nothing on it doesn’t
                break the streak.
              </li>
              <li>
                <b>Today’s list</b> shows how many topics are done, then one card per topic. The
                card says <b>Learn</b> (the first time) or <b>Review</b> (coming back), the minutes
                to spend, the topic and subject, and what to do.
              </li>
              <li>
                A <b>Needs practice</b> badge means the topic felt hard on 2 of its last 3 times, so
                it gets a little more time. <b>Mastered</b> means it was Easy {MASTERY_EASY_STREAK}{' '}
                times in a row.
              </li>
            </ul>
            <h3 className={h3}>Finishing a topic</h3>
            <ol className={steps}>
              <li>Study the topic as the card says.</li>
              <li>
                Under <b>How did it go?</b>, tap Again, Hard, Good or Easy (see the next part).
              </li>
              <li>
                Tap <b>Mark completed</b>. A completed topic can’t be changed back, so check the
                rating first.
              </li>
            </ol>
            <p className={p}>
              No time for one today? Tap <b>Skip</b>. Skipped or missed topics come back on the next
              study day, in their place, so missing a day doesn’t ruin the plan. On a long list,
              start from the top.
            </p>
            <p className={p}>
              When the last topic is done, the days ahead are updated based on how today went.
            </p>
          </Section>

          <Section id="ratings" title="5. Again, Hard, Good or Easy?">
            <p className={p}>
              The rating tells the app how well your child remembered the topic, and decides when
              it comes back.
            </p>
            <ul className="mt-4 flex flex-col gap-3">
              {RATINGS.map((r) => (
                <li key={r.label} className="rounded-2xl bg-white p-4">
                  <span
                    className={`inline-flex h-9 items-center rounded-full px-4 text-sm font-semibold ${r.tone}`}
                  >
                    {r.label}
                  </span>
                  <p className="mt-2 font-semibold text-black">{r.meaning}</p>
                  <p className="mt-1">{r.next}</p>
                </li>
              ))}
            </ul>
            <p className={p}>
              After {MASTERY_EASY_STREAK} Easy reviews in a row, a topic is <b>Mastered</b>. It
              still comes back at least every {MASTERED_MAX_INTERVAL_DAYS} days for a quick check,
              and once more before the exam. Rating it Hard or Again takes the badge away.
            </p>
            <p className={p}>
              However well a topic goes, it is never left too long before the exam: gaps get
              shorter as the exam gets closer.
            </p>
            <p className={p}>
              <b>Honest ratings matter most.</b> Tapping Easy to finish sooner makes the topic come
              back too late. When unsure, choose Good.
            </p>
          </Section>

          <Section id="weekends" title="6. Weekends: revision days">
            <p className={p}>
              On revision days (Saturday, and Sunday unless you turned it off), Today shows{' '}
              <b>Revision day</b> instead of the daily list. It lists topics from this year’s
              earlier exams, grouped so the most useful ones come first:
            </p>
            <ul className={list}>
              <li>
                <b>Final look before the exam</b> (the last two weekends): everything, the one
                studied longest ago first.
              </li>
              <li>
                <b>Rated hard</b> and <b>Needs it most</b>: start here.
              </li>
              <li>
                <b>Time for another look</b>: revised more than 4 weeks ago.
              </li>
              <li>
                <b>Not yet revised for this exam</b>, <b>Known well</b>, <b>Revised</b> and{' '}
                <b>Found easy</b>: the rest.
              </li>
            </ul>
            <p className={p}>
              Your child picks any topics, revises them, taps <b>I revised this</b> and says how it
              went. <b>Again</b> puts the topic back on the daily list until the exam; <b>Hard</b>{' '}
              keeps it at the top of the weekend list.
            </p>
            <p className={p}>
              In the first term of a school year there is nothing from earlier exams yet, so
              weekends show the normal daily list. To revise earlier topics on any day, open{' '}
              <b>Revise earlier topics</b> from the menu.
            </p>
          </Section>

          <Section id="plan" title="7. The Plan tab">
            <p className={p}>
              The Plan shows the days until the exam, how today is going, <b>This week</b> day by
              day, and what’s <b>Coming up</b>. From here you can open today’s list, revise earlier
              topics, read reports or change settings.
            </p>
            <p className={p}>
              You never need to rebuild the plan by hand. It updates by itself when you add topics,
              log marks or change settings. Topics already done stay done.
            </p>
          </Section>

          <Section id="quiz" title="8. The Quiz tab">
            <p className={p}>
              The <b>Daily Brain Challenge</b> is a few fun questions each day for grades 4 to 10.
              Your child answers them all and submits. It is only for practice: it isn’t a test and
              it doesn’t change the study plan. If nothing is there yet, check back later in the
              day.
            </p>
          </Section>

          <Section id="tests" title="9. Logging tests and marks">
            <p className={p}>
              After a class test, open the menu and tap <b>Log a test</b>. Give it a name and date,
              then for each subject either log one mark for the whole subject or separate marks for
              each topic. Leave out subjects the test didn’t cover. “Out of” can be different from
              the usual full marks, for a /20 quiz for example.
            </p>
            <p className={p}>
              Tap <b>Save marks &amp; update plan</b>. Marks help the app decide what to revise
              first, and a topic whose marks fall comes back sooner. To correct or delete a test,
              open <b>Test history</b>.
            </p>
          </Section>

          <Section id="analysis" title="10. Analysis">
            <p className={p}>
              Analysis shows the overall average, an estimated score for each subject, and the{' '}
              <b>priority topics</b>: the ones to focus on. It is worked out from the marks you log,
              so it gets better the more tests you add.
            </p>
          </Section>

          <Section id="reports" title="11. Weekly reports">
            <p className={p}>
              A report arrives every Sunday evening, the first one after your child’s first full
              week. Home shows <b>New</b> when one is ready. It covers study time, topics getting
              stronger or needing attention, the quiz, daily habits, tests, the coming week, and{' '}
              <b>one thing to do this week</b>. Find all reports under <b>Reports</b> in the menu.
            </p>
          </Section>

          <Section id="new-exam" title="12. When an exam is over">
            <p className={p}>
              After an exam, start the next one: open the menu, tap <b>New exam cycle</b>, and enter
              the next exam and its date. Add the exam’s marks now, or later with{' '}
              <b>Add exam marks</b> if results aren’t out yet. Topics from the exam just finished
              move to weekend revision by themselves.
            </p>
            <p className={p}>
              Only got the exam date wrong? Change it on the You tab instead. When your child moves
              up a class, choose <b>Start a new academic session with no previous exams</b>. It
              appears on Today, Plan and Analysis once the current exam is over.
            </p>
          </Section>

          <Section id="settings" title="13. The You tab: settings">
            <p className={p}>
              Here you can change your child’s details, the exam date, whether Sunday is a revision
              day, and whether the plan ends 7 days before the exam (so the last week is free for
              your child’s own revision). There are also links to subjects and test marks.
            </p>
            <p className={p}>
              Saving rebuilds the plan from today. Topics already done stay as they are.
            </p>
          </Section>

          <Section id="paying" title="14. Paying and your account">
            <ul className={list}>
              <li>
                You pay for each child. {monthly.label}: Rs {monthly.firstRs} for the first child,
                Rs {monthly.additionalRs} for each other child. {term.label}: Rs {term.firstRs}, or
                Rs {term.additionalRs} for each other child.
              </li>
              <li>
                Scan our QR code in the app and enter the transaction ID. Your child’s card says{' '}
                <b>Payment being checked</b> until we confirm it, usually within 24 hours. The app
                stays open while we check.
              </li>
              <li>
                Nothing renews by itself. When the paid time ends, your child keeps full use for{' '}
                {GRACE_DAYS} more days, then the child’s pages lock until you pay again. Nothing is
                deleted.
              </li>
              <li>
                Changed your mind? See our{' '}
                <Link href="/refund" className={link}>
                  Refund Policy
                </Link>
                .
              </li>
              <li>
                <b>Account</b> (top of Home) shows every device you’re signed in on, and is where you
                can ask us to delete your account and data.
              </li>
            </ul>
          </Section>

          <Section id="install" title="15. Putting the app on your phone">
            <p className={p}>
              Add it to your home screen and it opens like any other app. It takes about a minute, in
              Chrome on Android or Safari on iPhone.
            </p>
            <InstallGuideButton className={buttonClass('primary', 'md', 'mt-4')}>
              Show me the steps
            </InstallGuideButton>
          </Section>

          <Section id="parent-tips" title="16. Tips for parents">
            <ul className={list}>
              <li>Sit with your child for the first few days until the routine feels easy.</li>
              <li>Add topics on the day they’re taught. That is what keeps the plan right.</li>
              <li>Encourage honest ratings. Again and Hard are not bad marks; they help.</li>
              <li>Read the weekly report on Sunday and do its “one thing”.</li>
              <li>Missed a day or two? Just carry on. The plan catches up by itself.</li>
            </ul>
          </Section>

          <section aria-labelledby="more-help" className="mt-12 rounded-[25px] bg-white p-6 shadow-[0_12px_30px_rgba(0,0,0,0.07)] sm:p-8">
            <h2 id="more-help" className="text-xl font-extrabold tracking-tight text-black">
              Still stuck?
            </h2>
            <p className="mt-2">
              See{' '}
              <Link href="/support" className={link}>
                Help &amp; Support
              </Link>{' '}
              for common questions, or write to us there.
            </p>
            <p className="mt-4">Dismissed a tip on one of the screens and want it back?</p>
            <div className="mt-3">
              <ShowTipsAgain />
            </div>
          </section>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
