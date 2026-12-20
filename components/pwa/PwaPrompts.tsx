'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

import { Button } from '@/components/ui/Button';
import {
  INSTALL_DISMISSED_KEY,
  INSTALL_GUIDE_SEEN_KEY,
  OPEN_INSTALL_GUIDE,
  PWA_BACKGROUND,
  installGuideArea,
} from '@/lib/pwa/platform';
import { InstallGuide } from './InstallGuide';
import { SKIP_WAITING } from '@/lib/pwa/service-worker';

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<unknown>;
}
declare global {
  interface Window {
    __installPrompt?: InstallPromptEvent;
  }
}

/** Just long enough for the page to appear behind the install guide. */
const GUIDE_DELAY_MS = 700;

function remembered(store: 'localStorage' | 'sessionStorage', key: string): boolean {
  try {
    return window[store].getItem(key) === '1';
  } catch {
    return false;
  }
}

function remember(store: 'localStorage' | 'sessionStorage', key: string) {
  try {
    window[store].setItem(key, '1');
  } catch {
    // Private mode: it comes back next visit, which is harmless.
  }
}

function Bar({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 bg-[#FCE9B9] px-5 py-2.5 text-sm font-medium text-black">
      {children}
    </div>
  );
}

/**
 * Registers the service worker, and offers two things:
 *
 * - An update: a slim bar at the top of the page. Not on a child's pages
 *   (/students/...), and nothing reloads until a parent taps Refresh.
 * - Installing the app: the install guide opens by itself when someone arrives
 *   and again when they sign in, and a "Get the app" button stays on screen on
 *   every page. Both stop for good once the app is installed or the person says
 *   no in the guide. An InstallGuideButton still opens it after that.
 */
export function PwaPrompts() {
  const pathname = usePathname();
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  // False until checked, so nothing flashes in an installed app.
  const [offering, setOffering] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const refreshRequested = useRef(false);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const sw = navigator.serviceWorker;

    // A worker left behind by trying a production build on this machine would
    // keep serving old files to `next dev`.
    if (process.env.NODE_ENV !== 'production') {
      sw.getRegistrations().then((all) => all.forEach((r) => r.unregister()));
      return;
    }

    const onControllerChange = () => {
      if (refreshRequested.current) window.location.reload();
    };
    sw.addEventListener('controllerchange', onControllerChange);

    // With no current controller this is the first install, not an update.
    const watch = (worker: ServiceWorker | null) => {
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed' && sw.controller) setWaiting(worker);
      });
    };

    let registration: ServiceWorkerRegistration | undefined;
    sw.register('/sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        registration = reg;
        if (reg.waiting && sw.controller) setWaiting(reg.waiting);
        watch(reg.installing);
        reg.addEventListener('updatefound', () => watch(reg.installing));
      })
      .catch(() => {
        // The app works the same without it, just with no offline page.
      });

    // An installed app is often resumed for days without a page load.
    const onVisible = () => {
      if (document.visibilityState === 'visible') registration?.update().catch(() => {});
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      sw.removeEventListener('controllerchange', onControllerChange);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  useEffect(() => {
    const onOpen = () => setGuideOpen(true);
    window.addEventListener(OPEN_INSTALL_GUIDE, onOpen);

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    setOffering(!standalone && !remembered('localStorage', INSTALL_DISMISSED_KEY));

    const onReady = () => setInstallEvent(window.__installPrompt ?? null);
    const onInstalled = () => {
      remember('localStorage', INSTALL_DISMISSED_KEY);
      setInstallEvent(null);
      setOffering(false);
      setInstalled(true);
    };
    onReady();
    window.addEventListener('installpromptready', onReady);
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      window.removeEventListener(OPEN_INSTALL_GUIDE, onOpen);
      window.removeEventListener('installpromptready', onReady);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const area = installGuideArea(pathname);
  useEffect(() => {
    if (!offering || !area) return;
    const key = `${INSTALL_GUIDE_SEEN_KEY}:${area}`;
    if (remembered('sessionStorage', key)) return;
    const timer = setTimeout(() => {
      remember('sessionStorage', key);
      setGuideOpen(true);
    }, GUIDE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [offering, area]);

  const showButton = offering && !pathname.startsWith('/admin');

  // Room to scroll the end of a signed-in page clear of the floating button.
  const signedIn = /^\/(dashboard|students|account|onboarding)(\/|$)/.test(pathname);
  useEffect(() => {
    if (!showButton || !signedIn) return;
    document.body.style.paddingBottom = '4.5rem';
    document.body.style.backgroundColor = PWA_BACKGROUND;
    return () => {
      document.body.style.paddingBottom = '';
      document.body.style.backgroundColor = '';
    };
  }, [showButton, signedIn]);

  const install = async () => {
    const event = installEvent;
    if (!event) return;
    setInstallEvent(null); // Each event can only be used once.
    window.__installPrompt = undefined;
    await event.prompt();
    await event.userChoice;
  };

  // Above the phone tabs (StudentBottomNav) where a page has them.
  const aboveTabs = /^\/(dashboard|students)(\/|$)/.test(pathname);

  return (
    <>
      {waiting && !pathname.startsWith('/students/') && (
        <Bar>
          <span>A new version of StudyPlan is ready.</span>
          <Button
            size="sm"
            onClick={() => {
              refreshRequested.current = true;
              waiting.postMessage(SKIP_WAITING);
            }}
          >
            Refresh
          </Button>
        </Bar>
      )}

      {showButton && (
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setGuideOpen(true)}
          className={clsx(
            'fixed right-4 z-30 inline-flex h-12 items-center gap-2 rounded-full border-2 border-white bg-[#F7CC46] px-5 text-sm font-bold text-black shadow-[0_6px_20px_rgba(0,0,0,0.25)] transition hover:bg-[#F0C33A] active:scale-95',
            aboveTabs
              ? 'bottom-[calc(5.5rem+env(safe-area-inset-bottom))] sm:bottom-4'
              : 'bottom-[calc(1rem+env(safe-area-inset-bottom))]',
          )}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
            <path d="M12 3v12M7 10.5l5 5 5-5M5 20h14" />
          </svg>
          Get the app
        </button>
      )}

      {guideOpen && (
        <InstallGuide
          installed={installed}
          onInstall={installEvent ? install : undefined}
          onStopOffering={
            offering
              ? () => {
                  remember('localStorage', INSTALL_DISMISSED_KEY);
                  setOffering(false);
                  setGuideOpen(false);
                }
              : undefined
          }
          onClose={() => setGuideOpen(false)}
        />
      )}
    </>
  );
}
