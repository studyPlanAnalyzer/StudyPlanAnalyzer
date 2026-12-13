import type { Metadata } from 'next';
import Link from 'next/link';

import { CONTACT_EMAIL, SiteFooter, SiteHeader, focusRing } from '@/components/landing/site';
import { GRACE_DAYS, PLANS } from '@/lib/billing/config';

// Shaped on Nepal's Consumer Protection Act 2075 and Electronic Commerce Act
// 2081: refund terms published before purchase, full refunds with no
// deductions when the service isn't as described, and complaints decided
// within 15 days. Have a Nepali lawyer review before relying on it.
const OPERATOR = 'StudyPlan Analyzer';
const LAST_UPDATED = '13 December 2026';

export const metadata: Metadata = {
  title: 'Refund Policy | StudyPlan Analyzer',
  description:
    'When and how StudyPlan Analyzer refunds payments: 7-day money-back on a first payment, full refunds for mistakes, and no automatic renewals.',
};

const monthly = PLANS.monthly;
const term = PLANS.term;
const termMonthFirst = Math.round(term.firstRs / term.months);
const termMonthOther = Math.round(term.additionalRs / term.months);

const h2 = 'mt-10 text-xl font-extrabold tracking-tight sm:text-2xl';
const link = `font-semibold text-black underline underline-offset-4 ${focusRing}`;

export default function RefundPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#FAF9F6] text-black">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[760px] flex-1 px-5 pb-20 pt-12 sm:px-7 sm:pt-16">
        <h1 className="text-[clamp(2rem,7vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.04em]">
          Refund Policy
        </h1>
        <p className="mt-3 text-sm text-[#65615D]">Last updated: {LAST_UPDATED}</p>

        {/* The short version */}
        <section
          aria-labelledby="summary-heading"
          className="mt-8 rounded-[25px] border border-[#9DDFC2] bg-[#EAF7F0] p-5 sm:p-7"
        >
          <h2 id="summary-heading" className="text-lg font-bold">
            The short version
          </h2>
          <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-base leading-7">
            <li>Changed your mind? Full refund within 7 days of a child&rsquo;s first payment.</li>
            <li>Paid twice, paid too much, or the app didn&rsquo;t work as described? Full refund.</li>
            <li>Nothing renews by itself. To stop, simply don&rsquo;t pay again.</li>
            <li>Refunds are paid in full, with no fees or deductions, within 7 days of approval.</li>
          </ul>
        </section>

        <article className="text-base leading-7 text-[#3d3a37]">
          <p className="mt-8">
            This policy explains when {OPERATOR} (&ldquo;we&rdquo;) refunds payments for the app,
            and how to ask. It is part of what you agree to when you pay, and it does not take
            away any right you have under Nepal&rsquo;s consumer laws.
          </p>

          <h2 className={h2}>1. How payment works</h2>
          <p className="mt-2">
            You pay for each child separately, by scanning our QR code and entering the
            transaction ID. {monthly.label} costs Rs {monthly.firstRs} for your first child and Rs{' '}
            {monthly.additionalRs} for each other child. {term.label} costs Rs {term.firstRs}, and
            Rs {term.additionalRs} for each other child. We check each payment by hand, usually
            within 24 hours, and your child can use the app the whole time.
          </p>
          <p className="mt-2">
            <b>Nothing renews automatically.</b> When the paid time ends, your child keeps full use
            for {GRACE_DAYS} more days at no cost, and then the app locks until you pay again. To
            cancel, you don&rsquo;t need to do anything. Nothing is deleted while the app is locked.
          </p>

          <h2 className={h2}>2. 7-day money-back on a first payment</h2>
          <p className="mt-2">
            If you are not happy for any reason, ask within 7 days of a child&rsquo;s{' '}
            <b>first</b> payment and we refund it in full. You don&rsquo;t have to give a reason.
            This applies once per child: later payments for the same child are covered by sections
            3 and 4.
          </p>

          <h2 className={h2}>3. Always refunded in full</h2>
          <p className="mt-2">Whenever you paid, we refund the whole amount if:</p>
          <ul className="mt-2 flex list-disc flex-col gap-2 pl-6">
            <li>you paid twice for the same thing, or paid more than the price shown;</li>
            <li>
              you made a second payment for a child while an earlier one was still being checked;
            </li>
            <li>you deleted a child before we verified their payment;</li>
            <li>
              the app did not work as described: for example, a feature we advertised was missing,
              or the app could not be used for a day or more because of a problem on our side. In
              that case you can choose a refund or the same number of extra days free.
            </li>
          </ul>

          <h2 className={h2}>4. After the first 7 days</h2>
          <ul className="mt-2 flex list-disc flex-col gap-2 pl-6">
            <li>
              <b>{monthly.label}:</b> we don&rsquo;t refund a month that has already started.
            </li>
            <li>
              <b>{term.label}:</b> we refund each whole month not yet started, at the term&rsquo;s
              monthly rate: Rs {termMonthFirst} a month for your first child, Rs {termMonthOther}{' '}
              for each other child. The month already started is not refunded.
            </li>
          </ul>

          <h2 className={h2}>5. Payments through your school</h2>
          <p className="mt-2">
            If you used a school reference code, the school paid us, not you. Please ask the school
            about any refund of fees you paid to them.
          </p>

          <h2 className={h2}>6. Deleting a child or your account</h2>
          <p className="mt-2">
            Deleting a child or your account doesn&rsquo;t refund anything by itself. If you want a
            refund, ask us before you delete, or say so in your deletion request, and sections 2 to
            4 apply. Price changes never affect time you have already paid for.
          </p>

          <h2 className={h2}>7. How to ask for a refund</h2>
          <ol className="mt-2 flex list-decimal flex-col gap-2 pl-6">
            <li>
              Email us at{' '}
              <a href={`mailto:${CONTACT_EMAIL}?subject=Refund%20request`} className={link}>
                {CONTACT_EMAIL}
              </a>{' '}
              with your child&rsquo;s name, the transaction ID and why you are asking.
            </li>
            <li>We confirm we have your request within 24 hours.</li>
            <li>We decide within 15 days and tell you the outcome and the reason.</li>
            <li>
              If approved, we pay the refund within 7 days, back to the same wallet or bank account
              you paid from, with no fees or deductions.
            </li>
          </ol>

          <h2 className={h2}>8. Complaints</h2>
          <p className="mt-2">
            If you are unhappy with a refund decision or anything else about the app, email us with
            &ldquo;Complaint&rdquo; in the subject. We acknowledge complaints within 24 hours and
            decide within 15 days. You can also contact Nepal&rsquo;s Department of Commerce,
            Supplies and Consumer Protection (toll-free 1137).
          </p>

          <p className="mt-10">
            Questions? See{' '}
            <Link href="/support" className={link}>
              Help &amp; Support
            </Link>{' '}
            or our{' '}
            <Link href="/privacy" className={link}>
              Privacy Policy
            </Link>
            .
          </p>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
