import type { Metadata } from 'next';
import Link from 'next/link';

import { LaptopPreview, MiniReport, MiniRevise, MiniToday } from '@/components/landing/AppPreview';
import { LandingStyles } from '@/components/landing/LandingStyles';
import {
  SiteFooter,
  SiteHeader,
  container,
  focusRing,
} from '@/components/landing/site';
import { PLANS } from '@/lib/billing/config';

export const metadata: Metadata = {
  title: 'StudyPlan Analyzer: help your child remember what they study',
  description:
    'A study plan for every day until the exam, for parents in Nepal. Each topic comes back just before it is forgotten.',
  openGraph: {
    title: 'StudyPlan Analyzer',
    description:
      'Help your child remember what they study. A plan for every day until the exam, with each topic brought back just before it is forgotten.',
    type: 'website',
  },
};



const pillBlack = `inline-flex min-h-[52px] items-center justify-center rounded-full bg-black px-7 text-base font-semibold text-white transition-all duration-200 hover:bg-black/80 active:scale-95 ${focusRing}`;
const pillGrey = `inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#F0EFED] px-7 text-base font-semibold text-black transition-all duration-200 hover:bg-[#E7E5E2] active:scale-95 ${focusRing}`;

const eyebrow = 'text-sm font-bold uppercase tracking-[0.08em] text-[#65615D]';
const sectionHeading =
  'text-[clamp(1.75rem,6vw,3rem)] font-extrabold leading-[1.1] tracking-[-0.04em]';
const sectionLead = 'mt-4 max-w-2xl text-lg leading-8 text-[#65615D]';
const section = `${container} pb-20 lg:pb-28`;

const colourCard =
  'rounded-[25px] border-[6px] border-white p-6 shadow-[0_12px_22px_rgba(0,0,0,0.13)] sm:p-7';
const whiteCard =
  'rounded-[32px] bg-white p-5 shadow-[0_12px_30px_rgba(0,0,0,0.07)] sm:p-8';

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

// DEMO: made-up parents for the layout. Replace with real parents' words
// (with their permission) before this page goes live.
const HERO_PROOF = {
  initials: [
    { i: 'S', colour: 'bg-[#F7CC46]' },
    { i: 'R', colour: 'bg-[#9DDFC2]' },
    { i: 'A', colour: 'bg-[#A5A9F0]' },
  ],
  line: 'Aarav’s Science went from 54 to 78. Riya stopped cramming the night before.',
};

// "The usual way" against the plan, row by row.
const COMPARISON: { usual: [string, string]; plan: [string, string] }[] = [
  {
    usual: [
      'Study it once, move on',
      'A chapter is done in class and not opened again until the exam. By then most of it is gone.',
    ],
    plan: [
      'Every topic comes back',
      'Each topic returns just before it would be forgotten: sooner if it felt hard, later if it felt easy.',
    ],
  },
  {
    usual: [
      'Cramming before the exam',
      'Everything is piled into the last week. It is tiring, stressful, and fades a few days later.',
    ],
    plan: [
      'A little every day',
      'Short sessions spread over all the days until the exam, so the final week is for a last look.',
    ],
  },
  {
    usual: [
      'Guessing what to revise',
      'Nobody knows which topics are weak until the marks come back, and then it is too late.',
    ],
    plan: [
      'Weak topics first',
      'Your child’s own ratings and test marks decide which topics get time first.',
    ],
  },
];

// Problem scenarios and how the plan answers each.
const PROBLEMS: { problem: string; fix: string }[] = [
  {
    problem: '“I studied this, but I’ve forgotten it.”',
    fix: 'Each topic is brought back just before it slips away, until it sticks.',
  },
  {
    problem: '“There’s too much to revise before the exam.”',
    fix: 'The work is spread over every day until the exam. You can even end the plan a week early.',
  },
  {
    problem: '“I don’t know where to start.”',
    fix: 'Today’s list is ready every day, in order. Start at the top.',
  },
  {
    problem: '“New chapters keep being taught.”',
    fix: 'Add what was taught today in a few taps, and it is on tomorrow’s list.',
  },
  {
    problem: '“We missed a few days.”',
    fix: 'Missed sessions come back the next day. Nothing is counted as done that was not done.',
  },
  {
    problem: '“I can’t tell if my child is really studying.”',
    fix: 'Your child rates every session, and a weekly report shows time spent and what to focus on next.',
  },
];

const PRODUCT = [
  {
    title: 'Today’s plan',
    body: 'Every day, the topics to learn and review, timed and in order.',
    picture: <MiniToday />,
  },
  {
    title: 'Revision days',
    body: 'Weekends for topics from earlier exams, weakest first.',
    picture: <MiniRevise />,
  },
  {
    title: 'Reports and analysis',
    body: 'A weekly report, test marks, and what to focus on next.',
    picture: <MiniReport />,
  },
];

const ALSO_INSIDE = [
  'Daily Brain Challenge',
  'To-do list and streak',
  'Test marks and analysis',
  'More than one child in one account',
  'Installs on your phone like an app',
];

// DEMO: made-up reviews for the layout. Replace with real parents' reviews
// (with their permission), and remove the "Sample reviews" tag, before this
// page goes live.
const REVIEWS = [
  {
    tag: 'Grade 8 · Kathmandu',
    quote:
      'He used to read a chapter once and forget it by the exam. Now the app brings it back at the right time, and he actually remembers it.',
    result: 'Science 54 → 78',
    name: 'Sunita Shrestha',
    who: 'Mother of Aarav',
    colour: 'bg-[#F7CC46]',
  },
  {
    tag: 'Grade 6 · Pokhara',
    quote:
      'No more asking “did you study?” every evening. I look at her ratings and we talk about what felt hard.',
    result: 'Revises 5 days a week',
    name: 'Ramesh Thapa',
    who: 'Father of Riya',
    colour: 'bg-[#9DDFC2]',
  },
  {
    tag: 'Grade 10 · Lalitpur',
    quote:
      'The weekend revision lists put the topics she was unsure about first. The final week before the exam was calm for once.',
    result: 'Maths 61 → 80',
    name: 'Anjali Gurung',
    who: 'Mother of Prerana',
    colour: 'bg-[#A5A9F0]',
  },
  {
    tag: 'Grades 5 and 9 · Butwal',
    quote:
      'Both my sons are in one account, each with his own plan. The weekly report tells me in two minutes how the week went.',
    result: 'Two children, one account',
    name: 'Bikash Karki',
    who: 'Father of two',
    colour: 'bg-[#F2A99F]',
  },
];

const PLAN_FEATURES = [
  'A plan for every day until the exam',
  'Every topic brought back before it is forgotten',
  'Revision days for earlier exams’ topics',
  'Weekly reports, test marks and analysis',
  'Daily Brain Challenge and to-do list',
];

const monthly = PLANS.monthly;
const term = PLANS.term;
const termPerMonth = Math.round(term.firstRs / term.months);

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Which classes and subjects can I add?',
    a: 'Grades 4 to 10. You add your child’s subjects yourself. Mathematics, Science and English are filled in to start, and we suggest topics for common subjects, including Nepali, Social Studies and Computer Science. You can add, rename or remove any of them.',
  },
  {
    q: 'How much time does my child need each day?',
    a: 'A few short sessions on a school day. Learning a new topic takes 20 to 40 minutes and a review 15 to 25, depending on how hard the topic is. From the second term, Saturdays and Sundays are revision days for topics from earlier exams.',
  },
  {
    q: 'How does the plan decide what comes back, and when?',
    a: 'It is built on SM-2, a spaced-repetition method published by Piotr Wozniak in 1990 and used in many revision tools. We adapted it for school exams: gaps between reviews never stretch past the days left before the exam, and topics your child finds hard come back sooner.',
  },
  {
    q: 'Does my child need a phone?',
    a: 'Only at the start and the end. Your child opens today’s session on your phone, tablet or computer, puts it away to study, and comes back to mark how it went. Everything happens in your own account; there is no separate sign-in for your child.',
  },
  {
    q: 'What if we miss some days?',
    a: 'Missed sessions come back the next day. They are never counted as revision, so your child’s schedule is never moved forward for something they did not do.',
  },
  {
    q: 'What happens when the school teaches something new?',
    a: 'Add it on the Subjects page in a few taps. It is on tomorrow’s list, and the plan makes room for it.',
  },
  {
    q: 'How much does it cost, and how do I pay?',
    a: `${monthly.label}: Rs ${monthly.firstRs} for your first child and Rs ${monthly.additionalRs} for each other child. ${term.label}: Rs ${term.firstRs}, and Rs ${term.additionalRs} for each other child. You pay by scanning our QR code and entering the transaction ID. We check it within 24 hours, and your child can use the app the whole time.`,
  },
  {
    q: 'Our school gave us a reference code. How does that work?',
    a: 'Enter the code when you pay. We confirm with the school within 24 hours, and your child can use the app meanwhile. Once confirmed, your child is covered for as long as the school has paid.',
  },
  {
    q: 'Can I add more than one child?',
    a: 'Yes, all in one account, each with their own plan. Every child after the first costs less.',
  },
  {
    q: 'What happens after the exam?',
    a: 'Start the next exam cycle with its date. Topics from the exam that just ended move to the weekend revision lists, so they are not forgotten either.',
  },
  {
    q: 'Can I install it on my phone?',
    a: 'Yes. Open the site in your phone’s browser and add it to your home screen. It opens like an app.',
  },
  {
    q: 'Is my family’s information safe?',
    a: 'There are no ads, we do not sell your information, and the app sends no marketing email. Our Privacy Policy explains what we keep and why.',
  },
];

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

function CheckIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function CrossIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

// Google's "G" mark on a white disc, as Google's sign-in buttons show it.
function GoogleIcon() {
  return (
    <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white">
      <svg viewBox="0 0 48 48" className="h-[18px] w-[18px]">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
    </span>
  );
}

function GoogleButton({ label = 'Continue with Google' }: { label?: string }) {
  return (
    <Link href="/login" className={`${pillBlack} gap-3 pl-3`}>
      <GoogleIcon />
      {label}
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

// Public. No sign-in check here: signed-in visitors see this page too, and
// "Sign in" on /login sends them straight on if still signed in.
export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF9F6] text-black">
      <LandingStyles />

      <SiteHeader />

      <main>
        {/* 1. HERO: the problem, with the app in a laptop */}
        <section className={`${container} grid items-center gap-12 pb-20 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12 lg:pb-28 lg:pt-20`}>
          <div>
            <p className="inline-flex rounded-full border border-black/10 bg-white px-4 py-1.5 text-sm font-bold uppercase tracking-[0.08em] text-[#65615D]">
              Built on SM-2 spaced repetition
            </p>
            <h1 className="isolate mt-6 text-[clamp(2rem,5.5vw,2.6rem)] font-extrabold leading-[1.12] tracking-[-0.035em] text-balance">
              Your child studies every evening. So why does it{' '}
              <span className="lp-underline">slip away</span> by the exam?
            </h1>

            <p className="mt-5 max-w-xl text-lg leading-8">
              Most of what is studied once is forgotten within weeks. StudyPlan Analyzer gives
              your child a plan for every day until the exam, and brings each topic back just
              before it is forgotten.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <GoogleButton />
              <a href="#product" className={pillGrey}>
                See how it works
              </a>
            </div>
            <p className="mt-3 text-sm text-[#65615D]">Sign in with Google. No password to remember.</p>

            {/* Proof line (DEMO: see HERO_PROOF) */}
            <div className="mt-8 flex items-center gap-4">
              <div className="flex -space-x-2" aria-hidden="true">
                {HERO_PROOF.initials.map((p) => (
                  <span
                    key={p.i}
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#FAF9F6] text-sm font-black ${p.colour}`}
                  >
                    {p.i}
                  </span>
                ))}
              </div>
              <div>
                <p className="text-base font-bold leading-6">{HERO_PROOF.line}</p>
                <p className="text-sm text-[#65615D]">Your child’s plan is ready in 5 minutes.</p>
              </div>
            </div>
          </div>

          <div className="px-[6%] lg:px-0 xl:-mr-10 min-[1400px]:-mr-28">
            <LaptopPreview label="The Today page: three topics to study, rating buttons, a to-do list and a 4-day streak" />
          </div>
        </section>

        {/* 2. WHY NOTHING HAS WORKED: the usual way against the plan */}
        <section className={section}>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className={sectionHeading}>Why nothing you’ve tried has worked.</h2>
            <p className={`${sectionLead} mx-auto`}>
              Tuition, guidebooks, late nights before the exam. Here is what the usual way of
              studying leaves out.
            </p>
          </div>

          <div className="mt-12 grid items-stretch gap-5 lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
            <div className="rounded-[32px] bg-[#F0EFED] p-6 sm:p-8">
              <p className="text-lg font-extrabold">The usual way</p>
              <ul className="mt-6 flex flex-col gap-6">
                {COMPARISON.map(({ usual: [title, body] }) => (
                  <li key={title} className="flex gap-4">
                    <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F2A99F]">
                      <CrossIcon />
                    </span>
                    <div>
                      <p className="text-lg font-bold">{title}</p>
                      <p className="mt-1 text-base leading-7 text-[#65615D]">{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-center" aria-hidden="true">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black text-base font-black text-white">
                vs
              </span>
            </div>

            <div className={`${colourCard} bg-[#9DDFC2] sm:p-8`}>
              <p className="text-lg font-extrabold">StudyPlan Analyzer</p>
              <ul className="mt-6 flex flex-col gap-6">
                {COMPARISON.map(({ plan: [title, body] }) => (
                  <li key={title} className="flex gap-4">
                    <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-white">
                      <CheckIcon />
                    </span>
                    <div>
                      <p className="text-lg font-bold">{title}</p>
                      <p className="mt-1 text-base leading-7">{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 3. PROBLEMS AND HOW THEY'RE SOLVED */}
        <section className={section}>
          <div className={`${whiteCard} sm:p-10 lg:p-14`}>
            <h2 className={`${sectionHeading} max-w-3xl`}>Sound familiar? Here’s how the plan fixes it.</h2>
            <p className={sectionLead}>
              The problems parents tell us about most, and what the app does about each one.
            </p>

            <ul className="mt-10 grid gap-4 md:grid-cols-2">
              {PROBLEMS.map((p) => (
                <li key={p.problem} className="rounded-[25px] bg-[#FAF9F6] p-5 sm:p-6">
                  <p className="text-lg font-bold leading-7">{p.problem}</p>
                  <p className="mt-3 flex gap-3 text-base leading-7 text-[#3d3a37]">
                    <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F7CC46]">
                      <ArrowIcon />
                    </span>
                    <span>{p.fix}</span>
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <GoogleButton label="Start your child’s plan" />
            </div>
          </div>
        </section>

        {/* 4. THE PRODUCT */}
        <section id="product" className={`${section} scroll-mt-24`}>
          <div className="mx-auto max-w-3xl text-center">
            <p className={eyebrow}>The app</p>
            <h2 className={`${sectionHeading} mt-3`}>This is exactly what you get.</h2>
            <p className={`${sectionLead} mx-auto`}>
              Not tips or theory. A daily plan built from your child’s own subjects, topics and
              exam date.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-[#F0EFED] px-4 py-1.5 text-sm font-bold">Ready in 5 minutes</span>
              <span className="rounded-full bg-[#F0EFED] px-4 py-1.5 text-sm font-bold">Grades 4 to 10</span>
              <span className="rounded-full bg-[#F0EFED] px-4 py-1.5 text-sm font-bold">Matched to your exam date</span>
            </div>
          </div>

          <div className="mx-auto mt-12 max-w-4xl px-[6%]">
            <LaptopPreview label="The StudyPlan Analyzer Today page" />
          </div>

          <ul className="mt-14 grid gap-5 md:grid-cols-3 lg:gap-6">
            {PRODUCT.map((p) => (
              <li key={p.title} className={`${whiteCard} flex flex-col gap-5`}>
                {p.picture}
                <div>
                  <h3 className="text-xl font-bold tracking-tight">{p.title}</h3>
                  <p className="mt-1 text-base leading-7 text-[#65615D]">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 text-base font-semibold">Also inside:</span>
            {ALSO_INSIDE.map((item) => (
              <span key={item} className="rounded-full bg-white px-4 py-2 text-base shadow-[0_4px_12px_rgba(0,0,0,0.05)]">
                {item}
              </span>
            ))}
          </div>
        </section>

        {/* 5. REVIEWS (DEMO: see REVIEWS) */}
        <section className={section}>
          <div className="mx-auto max-w-3xl text-center">
            <p className={eyebrow}>From parents in Nepal</p>
            <h2 className={`${sectionHeading} mt-3`}>Real families. Calmer exams.</h2>
            <p className={`${sectionLead} mx-auto`}>
              What changes when every topic comes back at the right time.
            </p>
            <span className="mt-5 inline-block rounded-full border border-dashed border-black/30 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#65615D]">
              Sample reviews
            </span>
          </div>

          <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:gap-6">
            {REVIEWS.map((r) => (
              <li key={r.name} className={`${whiteCard} flex flex-col gap-5`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#F0EFED] px-3 py-1 text-sm font-bold">{r.tag}</span>
                  <span className={`rounded-full px-3 py-1 text-sm font-bold ${r.colour}`}>{r.result}</span>
                </div>
                <blockquote className="text-lg leading-8">“{r.quote}”</blockquote>
                <div className="mt-auto flex items-center gap-3">
                  <span aria-hidden="true" className={`flex h-11 w-11 items-center justify-center rounded-full text-base font-black ${r.colour}`}>
                    {r.name[0]}
                  </span>
                  <div>
                    <p className="font-bold">{r.name}</p>
                    <p className="text-sm text-[#65615D]">{r.who}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. PRICING */}
        <section id="pricing" className={`${section} scroll-mt-24`}>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className={sectionHeading}>Less than a month of tuition. Every day until the exam.</h2>
            <p className={`${sectionLead} mx-auto`}>
              Every plan includes everything. Choose how long to pay for. Each child after the
              first costs less.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-2 lg:gap-6">
            <PriceCard
              name="Monthly"
              price={monthly.firstRs}
              period="1 month"
              extra={`Rs ${monthly.additionalRs} for each other child`}
            />
            <PriceCard
              name="Term"
              price={term.firstRs}
              period={`${term.months} months`}
              extra={`Rs ${termPerMonth} a month · Rs ${term.additionalRs} for each other child`}
              highlight
            />
          </div>

          <div className={`${colourCard} mx-auto mt-6 flex max-w-4xl flex-col gap-4 bg-[#FCE9B9] sm:flex-row sm:items-center sm:justify-between`}>
            <div>
              <p className="text-lg font-extrabold">Has your school paid for you?</p>
              <p className="mt-1 text-base leading-7">
                Enter the school’s reference code instead of paying. Your child is covered for
                as long as the school has paid.
              </p>
            </div>
            <Link href="/login" className={`${pillBlack} shrink-0`}>
              Use a school code
            </Link>
          </div>

          <ul className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-x-8 gap-y-3 text-base font-semibold">
            <li className="flex items-center gap-2"><CheckIcon /> Pay by QR code</li>
            <li className="flex items-center gap-2"><CheckIcon /> Checked within 24 hours, usable meanwhile</li>
            <li className="flex items-center gap-2"><CheckIcon /> No ads, no marketing email</li>
          </ul>
        </section>

        {/* 7. FAQ */}
        <section id="faq" className={`${section} grid scroll-mt-24 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14`}>
          <div>
            <h2 className={sectionHeading}>Frequently asked questions</h2>
            <p className="mt-4 text-base leading-7 text-[#65615D] lg:text-lg lg:leading-8">
              Everything parents want to know before they start. Something else?{' '}
              <Link href="/support" className={`font-semibold text-black underline underline-offset-4 ${focusRing}`}>
                Contact us
              </Link>
              .
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {FAQS.map((f) => (
              <details key={f.q} className="group rounded-[25px] bg-white shadow-[0_6px_18px_rgba(0,0,0,0.05)]">
                <summary
                  className={`flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 rounded-[25px] px-6 py-4 text-lg font-bold [&::-webkit-details-marker]:hidden ${focusRing}`}
                >
                  {f.q}
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0EFED] text-xl font-normal transition-transform duration-200 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="px-6 pb-6 text-base leading-7 text-[#65615D]">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function PriceCard({
  name,
  price,
  period,
  extra,
  highlight = false,
}: {
  name: string;
  price: number;
  period: string;
  extra: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        highlight
          ? `${colourCard} relative flex flex-col bg-[#F7CC46] sm:p-8`
          : `${whiteCard} relative flex flex-col`
      }
    >
      {highlight && (
        <span className="absolute -top-4 right-6 rounded-full bg-black px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
          Best value
        </span>
      )}
      <p className="text-lg font-extrabold">{name}</p>
      <p className="mt-4 flex items-baseline gap-2">
        <span className="text-5xl font-extrabold tracking-tight">Rs {price}</span>
        <span className="text-base font-semibold text-black/60">/ {period}</span>
      </p>
      <p className="mt-2 text-sm font-semibold text-black/60">First child. {extra}.</p>
      <ul className="mt-6 flex flex-col gap-3">
        {PLAN_FEATURES.map((f) => (
          <li key={f} className="flex gap-3 text-base leading-6">
            <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${highlight ? 'bg-black text-white' : 'bg-[#9DDFC2]'}`}>
              <CheckIcon />
            </span>
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <Link href="/login" className={`${highlight ? pillBlack : pillGrey} w-full`}>
          Choose {name.toLowerCase()}
        </Link>
      </div>
    </div>
  );
}
