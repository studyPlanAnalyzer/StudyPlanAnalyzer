import type { Metadata } from 'next';
import Link from 'next/link';

import {
  CONTACT_EMAIL,
  SiteFooter,
  SiteHeader,
  WHATSAPP_NUMBER,
  focusRing,
} from '@/components/landing/site';
import { InstallGuideButton } from '@/components/pwa/InstallGuideButton';
import { GRACE_DAYS } from '@/lib/billing/config';

export const metadata: Metadata = {
  title: 'Help & Support | StudyPlan Analyzer',
  description:
    'Answers to common questions about StudyPlan Analyzer, and how to reach us by email.',
};

const FAQS: { q: string; a: React.ReactNode }[] = [
  {
    q: 'I paid, but my child’s card still says “Payment being checked”.',
    a: 'We check every payment by hand, usually within 24 hours. Your child can use the app the whole time. If it has been longer than a day, email us the transaction ID and a screenshot of the payment.',
  },
  {
    q: 'It says my payment couldn’t be verified. What now?',
    a: 'We couldn’t find a payment with that transaction ID. Check the ID in your banking or wallet app and pay again from your child’s card. Each transaction ID can be used only once, so if you are sure it was right, email us a screenshot instead of paying twice.',
  },
  {
    q: 'Our school’s reference code doesn’t work.',
    a: 'If it says the school’s payment isn’t active, the school hasn’t paid for this period yet, or its paid time has ended. Please ask the school office. If it says the code isn’t right, check it with the school office for a typing mistake.',
  },
  {
    q: 'What happens when the paid time runs out?',
    a: `Your child keeps full use of the app for ${GRACE_DAYS} more days, and the card shows when it will lock. Pay from your child’s card any time to carry on. Nothing is deleted while the app is locked.`,
  },
  {
    q: 'How do I get a refund?',
    a: (
      <>
        Email us with your child’s name, the transaction ID and why you’re asking. Within 7 days
        of a child’s first payment we refund in full, no questions asked; double payments and
        overpayments are always refunded. We reply within 24 hours, decide within 15 days, and pay approved refunds
        within 7 days to the account you paid from. See our{' '}
        <Link href="/refund" className="font-semibold text-black underline underline-offset-4">
          Refund Policy
        </Link>
        .
      </>
    ),
  },
  {
    q: 'I can’t sign in.',
    a: 'We use Google sign-in only, so use the same Google account you signed up with. If the button doesn’t appear, your browser may be too old: update it, or try Chrome or Safari. A private window can also help if an extension is getting in the way.',
  },
  {
    q: 'I entered the wrong exam date or subjects.',
    a: 'Change the exam date on your child’s Settings page and tap “Save & update plan”. Add, rename or remove subjects and topics on the Subjects page. The plan updates by itself.',
  },
  {
    q: 'We missed a few days. Is the plan ruined?',
    a: 'No. Missed sessions come back on the next day, in their place. Nothing is counted as done that wasn’t done, so the schedule stays honest.',
  },
  {
    q: 'My child moved up a class. How do we start the new year?',
    a: 'After the last exam of the year, open the Plan page and choose “Start a new academic session with no previous exams”. Enter the new class’s first exam, subjects and topics.',
  },
  {
    q: 'How do I put the app on my phone’s home screen?',
    a: (
      <>
        It takes about a minute, in Chrome on Android or Safari on iPhone.{' '}
        <InstallGuideButton className="font-semibold text-black underline underline-offset-4">
          Show me the steps
        </InstallGuideButton>
      </>
    ),
  },
  {
    q: 'How do I delete my account and data?',
    a: (
      <>
        On your{' '}
        <Link href="/account" className="font-semibold text-black underline underline-offset-4">
          Account page
        </Link>
        , choose “Delete my account and data”. We carry out requests within 24 hours, and you can
        cancel until then. To remove only one child, use “Delete child” on the dashboard. Our{' '}
        <Link href="/privacy" className="font-semibold text-black underline underline-offset-4">
          Privacy Policy
        </Link>{' '}
        explains what is kept.
      </>
    ),
  },
];

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3.5 6.5l8.5 6.5 8.5-6.5" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path d="M3.5 20.5l1.3-4.1A8.5 8.5 0 1 1 8 19.4z" />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.3-1.8-.9-.8.8c-1-.4-1.9-1.3-2.3-2.3l.8-.8-.9-1.8z" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.5v.5" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export default function SupportPage() {
  const whatsAppLabel = WHATSAPP_NUMBER
    ? `+${WHATSAPP_NUMBER.slice(0, 3)}-${WHATSAPP_NUMBER.slice(3)}`
    : '';

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FAF9F6] text-black">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[760px] flex-1 px-5 pb-20 pt-14 sm:px-7 sm:pt-20">
        <div className="text-center">
          <h1 className="text-[clamp(2.25rem,7vw,3.25rem)] font-extrabold leading-[1.05] tracking-[-0.04em]">
            Help &amp; Support
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-8 text-[#3d3a37]">
            Need a hand with your child’s plan? Look through the common questions below, or write
            to us directly.
          </p>
        </div>

        {/* The guide */}
        <Link
          href="/guide"
          className={`mt-12 flex items-center gap-4 rounded-[25px] bg-white p-5 shadow-[0_12px_30px_rgba(0,0,0,0.07)] transition hover:bg-black/[0.03] sm:p-7 ${focusRing}`}
        >
          <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF0FF] text-xl">
            📘
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">New to the app? Read the guide</span>
            <span className="mt-1 block text-base leading-7 text-[#65615D]">
              Step by step: adding your child, the daily list, ratings, weekends and reports.
            </span>
          </span>
          <ArrowIcon />
        </Link>

        {/* Good to know */}
        <section
          aria-labelledby="payments-heading"
          className="mt-8 flex gap-4 rounded-[25px] border border-[#F7CC46]/60 bg-[#FCF3D7] p-5 sm:p-7"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white">
            <InfoIcon />
          </span>
          <div className="flex flex-col gap-3 text-base leading-7">
            <h2 id="payments-heading" className="text-lg font-bold">
              Good to know about payments
            </h2>
            <p>
              Prices are in Nepali rupees. You pay only by scanning our QR code inside the app and
              entering the transaction ID, or with a reference code from your child’s school.
            </p>
            <p>
              We never ask for your card details, your Google password or a payment by phone. If
              anyone does in our name, it isn’t us: please let us know.
            </p>
          </div>
        </section>

        {/* Contact */}
        <section
          aria-labelledby="contact-heading"
          className="mt-8 rounded-[25px] bg-white p-6 shadow-[0_12px_30px_rgba(0,0,0,0.07)] sm:p-8"
        >
          <h2 id="contact-heading" className="text-2xl font-extrabold tracking-tight">
            Still need help?
          </h2>
          <p className="mt-2 text-base leading-7 text-[#65615D]">
            {WHATSAPP_NUMBER ? 'Reach us by email or WhatsApp.' : 'Write to us by email.'} We
            usually reply within 24 hours. Include your child’s name, and a screenshot if something
            looks wrong.
          </p>

          <div className={`mt-6 grid gap-3 ${WHATSAPP_NUMBER ? 'sm:grid-cols-2' : ''}`}>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className={`flex min-h-[56px] items-center gap-2.5 rounded-[16px] bg-black px-4 text-[15px] font-semibold sm:gap-3 sm:px-5 sm:text-base text-white transition hover:bg-black/80 active:scale-[0.98] ${focusRing}`}
            >
              <MailIcon />
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{CONTACT_EMAIL}</span>
              <ArrowIcon />
            </a>
            {WHATSAPP_NUMBER && (
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex min-h-[56px] items-center gap-3 rounded-[16px] border-2 border-[#9DDFC2] bg-[#EAF7F0] px-5 text-base font-semibold text-[#1e7a4c] transition hover:bg-[#DDF3E8] active:scale-[0.98] ${focusRing}`}
              >
                <WhatsAppIcon />
                <span className="min-w-0 flex-1">{whatsAppLabel}</span>
                <ArrowIcon />
                <span className="sr-only"> (opens WhatsApp)</span>
              </a>
            )}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-heading" className="mt-16 scroll-mt-24">
          <h2 id="faq-heading" className="text-[clamp(1.75rem,5vw,2.5rem)] font-extrabold tracking-[-0.03em]">
            Frequently asked questions
          </h2>

          <div className="mt-6 border-t border-black/10">
            {FAQS.map((f) => (
              <details key={f.q} className="group border-b border-black/10">
                <summary
                  className={`flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-bold leading-6 [&::-webkit-details-marker]:hidden ${focusRing}`}
                >
                  {f.q}
                  <ChevronIcon />
                </summary>
                <p className="pb-5 pr-9 text-base leading-7 text-[#65615D]">{f.a}</p>
              </details>
            ))}
          </div>

          <p className="mt-8 text-base leading-7 text-[#65615D]">
            Questions about how the plan works?{' '}
            <a href="/#faq" className={`font-semibold text-black underline underline-offset-4 ${focusRing}`}>
              See the questions parents ask
            </a>
            .
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
