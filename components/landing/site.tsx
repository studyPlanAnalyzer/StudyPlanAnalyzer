// The public pages' header and footer (home page and Help & Support).

import Link from 'next/link';

import { InstallGuideButton } from '@/components/pwa/InstallGuideButton';
import { AppLogo } from '@/components/ui/AppHeader';

export const CONTACT_EMAIL = 'studyplananalyzer@gmail.com';
/**
 * WhatsApp number for the Help & Support page, digits only with the country
 * code (e.g. '9779800000000'). Empty: no WhatsApp button is shown.
 */
export const WHATSAPP_NUMBER: string = '';
export const SM2_SOURCE = 'https://super-memory.com/english/ol/sm2.htm';

export const container = 'mx-auto w-full max-w-[1200px] px-5 sm:px-7 lg:px-10';
export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black';

const navLink = `inline-flex min-h-[44px] items-center rounded-full px-3 text-base font-semibold text-black/70 hover:text-black ${focusRing}`;

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-black/10 bg-white/95 shadow-[0_2px_14px_rgba(0,0,0,0.06)] backdrop-blur">
      <div className={`${container} flex items-center justify-between gap-3 py-2.5 sm:py-3`}>
        <Link href="/" className={`flex min-w-0 items-center gap-2 rounded-full sm:gap-3 ${focusRing}`}>
          <AppLogo className="h-9 w-9 shrink-0 sm:h-11 sm:w-11" />
          <span className="truncate text-base font-bold tracking-tight sm:text-xl">
            StudyPlan Analyzer
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          <a href="/#product" className={navLink}>How it works</a>
          <a href="/#pricing" className={navLink}>Pricing</a>
          <a href="/#faq" className={navLink}>FAQ</a>
          <Link href="/support" className={navLink}>Contact</Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/login"
            className={`hidden h-11 items-center justify-center rounded-full px-4 text-base font-semibold hover:bg-[#F0EFED] sm:flex ${focusRing}`}
          >
            Sign in
          </Link>
          <Link
            href="/login"
            className={`flex h-10 items-center justify-center whitespace-nowrap rounded-full bg-black px-4 text-[15px] font-semibold text-white transition hover:bg-black/80 active:scale-95 sm:h-11 sm:px-5 sm:text-base ${focusRing}`}
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}

const footerFocus =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';

const footerItem = `inline-flex min-h-[40px] items-center rounded text-base text-white/70 [overflow-wrap:anywhere] hover:text-white ${footerFocus}`;

export function SiteFooter() {
  return (
    <footer className="bg-[#1F1E1D] text-white">
      <div className={`${container} grid gap-12 pb-12 pt-16 lg:grid-cols-[1fr_1.4fr] lg:pt-20`}>
        <div className="flex flex-col items-start gap-5">
          <Link href="/" className={`flex items-center gap-3 rounded-full ${footerFocus}`}>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white">
              <AppLogo className="h-9 w-9" />
            </span>
            <span className="text-xl font-bold tracking-tight">StudyPlan Analyzer</span>
          </Link>
          <p className="text-base text-white/60">
            Made in Nepal, for <span className="font-semibold text-white">parents in Nepal</span>.
          </p>
          <Link
            href="/login"
            className={`inline-flex min-h-[52px] items-center gap-2 rounded-[14px] bg-[#F7CC46] px-6 text-base font-semibold text-black shadow-[0_8px_20px_rgba(247,204,70,0.25)] transition hover:bg-[#f3c22e] active:scale-95 ${footerFocus}`}
          >
            Get started <ArrowIcon />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          <FooterColumn title="Product">
            <FooterLink href="/#product">How it works</FooterLink>
            <FooterLink href="/#pricing">Pricing</FooterLink>
            <FooterLink href="/#faq">FAQ</FooterLink>
            <FooterLink href="/guide">How to use the app</FooterLink>
            <li>
              <InstallGuideButton className={`${footerItem} text-left`}>Install the app</InstallGuideButton>
            </li>
            <FooterLink href="/login">Sign in</FooterLink>
          </FooterColumn>
          <FooterColumn title="Company">
            <FooterLink href="/support">Contact Us</FooterLink>
            <FooterLink href="/support#faq">Help &amp; Support</FooterLink>
          </FooterColumn>
          <FooterColumn title="Legal">
            <FooterLink href="/privacy">Privacy Policy</FooterLink>
            <FooterLink href="/refund">Refund Policy</FooterLink>
            <FooterLink href={SM2_SOURCE} external>
              SM-2 source
            </FooterLink>
          </FooterColumn>
        </div>
      </div>

      <div className={`${container} flex flex-col items-center gap-1 pb-24 text-center sm:pb-12 text-sm text-white/50`}>
        <p>© {new Date().getFullYear()} StudyPlan Analyzer.</p>
        <p className="max-w-xl">
          Our revision schedule is built on the SuperMemo SM-2 algorithm by P. A. Wozniak (1990),
          adapted for school exams in Nepal.
        </p>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-base font-bold">{title}</p>
      <ul className="mt-3 flex flex-col">{children}</ul>
    </div>
  );
}

function FooterLink({
  href,
  external = false,
  children,
}: {
  href: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={footerItem}>
          {children}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : href.startsWith('/#') ? (
        <a href={href} className={footerItem}>
          {children}
        </a>
      ) : (
        <Link href={href} className={footerItem}>
          {children}
        </Link>
      )}
    </li>
  );
}
