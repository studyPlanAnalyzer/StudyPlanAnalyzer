'use client';

import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';

import { AppLogo } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { installTarget, type InstallDevice } from '@/lib/pwa/platform';

const TABS: { device: InstallDevice; label: string }[] = [
  { device: 'android', label: 'Android' },
  { device: 'ios', label: 'iPhone' },
  { device: 'computer', label: 'Computer' },
];

interface Step {
  /** The button to look for on screen, drawn beside the step. */
  icon?: React.ReactNode;
  text: React.ReactNode;
  /** For phones where the step looks different. */
  note?: React.ReactNode;
}

const OPEN_AND_SIGN_IN: Step = {
  text: (
    <>
      Open <b>StudyPlan</b> from its new icon.
    </>
  ),
  note: 'If it asks you to sign in, use the same Google account as before.',
};

const STEPS: Record<InstallDevice, Step[]> = {
  android: [
    {
      text: (
        <>
          Open this site in <b>Chrome</b>.
        </>
      ),
    },
    {
      icon: <DotsIcon />,
      text: (
        <>
          Tap the <b>three dots</b> at the top right.
        </>
      ),
    },
    {
      icon: <AddIcon />,
      text: (
        <>
          Tap <b>Add to Home screen</b>.
        </>
      ),
      note: 'On some phones it says “Install app”.',
    },
    {
      text: (
        <>
          Tap <b>Install</b>.
        </>
      ),
    },
    OPEN_AND_SIGN_IN,
  ],
  ios: [
    {
      text: (
        <>
          Open this site in <b>Safari</b>.
        </>
      ),
    },
    {
      icon: <ShareIcon />,
      text: (
        <>
          Tap the <b>Share</b> button.
        </>
      ),
      note: (
        <>
          Can’t see it? Tap the three dots (<b>•••</b>) beside the address first, then <b>Share</b>.
        </>
      ),
    },
    {
      text: (
        <>
          Tap <b>View More</b>.
        </>
      ),
      note: 'No View More? Scroll down the list instead.',
    },
    {
      icon: <AddIcon />,
      text: (
        <>
          Tap <b>Add to Home Screen</b>.
        </>
      ),
      note: 'Not in the list? Tap “Edit Actions” at the very bottom to add it.',
    },
    {
      text: (
        <>
          Tap <b>Add</b>.
        </>
      ),
      note: 'If you see “Open as Web App”, leave it on.',
    },
    OPEN_AND_SIGN_IN,
  ],
  computer: [
    {
      text: (
        <>
          Open this site in <b>Chrome</b> or <b>Edge</b>.
        </>
      ),
    },
    {
      icon: <InstallIcon />,
      text: (
        <>
          Click the <b>install</b> button at the right end of the address bar.
        </>
      ),
      note: 'On a Mac with Safari: open the File menu and choose “Add to Dock”.',
    },
    {
      text: (
        <>
          Click <b>Install</b>.
        </>
      ),
    },
  ],
};

/**
 * How to put the app on a phone's home screen, step by step, as a popup. It
 * opens on this device's steps; the tabs show the others. `onInstall` is given
 * only where the browser can install the app from a button.
 */
export function InstallGuide({
  installed,
  onInstall,
  onStopOffering,
  onClose,
}: {
  installed: boolean;
  onInstall?: () => void;
  /** The person has the app, or doesn't want it. Absent once they've said so. */
  onStopOffering?: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Only ever rendered after a tap or a timer, so never on the server.
  const [here] = useState(() =>
    installTarget(navigator.userAgent, navigator.platform, navigator.maxTouchPoints),
  );
  const [device, setDevice] = useState<InstallDevice>(here.device);

  // showModal keeps focus inside, closes on Escape and gives focus back after.
  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = overflow;
      el?.close();
    };
  }, []);

  const thisDevice = device === here.device;
  const wrongBrowser = thisDevice && !here.canInstallHere && !onInstall;
  // Already in the right browser (surely so): no need for "Open this site in ...".
  const rightBrowser = thisDevice && (!!onInstall || (device === 'ios' && here.canInstallHere));
  const steps = rightBrowser ? STEPS[device].slice(1) : STEPS[device];

  return (
    <dialog
      ref={dialog}
      aria-labelledby="install-guide-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-[26px] bg-white text-black shadow-2xl backdrop:bg-black/50"
    >
      <div className="p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <AppLogo className="h-11 w-11 shrink-0" />
          <div className="min-w-0 flex-1">
            <h2 id="install-guide-title" className="text-xl font-extrabold leading-7 tracking-tight">
              {installed ? 'StudyPlan is installed' : 'Use the mobile app'}
            </h2>
            <p className="mt-1 text-sm leading-6 text-[#65615D]">
              {installed
                ? 'Open it any time from the StudyPlan icon.'
                : 'Free, and no Play Store or App Store needed.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl hover:bg-black/5"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        {installed ? (
          <Button className="mt-6 w-full" onClick={onClose}>
            Done
          </Button>
        ) : (
          <>
            <div role="group" aria-label="Your device" className="mt-5 grid grid-cols-3 gap-1 rounded-full bg-[#F0EFED] p-1">
              {TABS.map((t) => (
                <button
                  key={t.device}
                  type="button"
                  aria-pressed={device === t.device}
                  onClick={() => setDevice(t.device)}
                  className={clsx(
                    'min-h-11 rounded-full text-sm font-semibold transition',
                    device === t.device ? 'bg-white shadow-sm' : 'text-black/60 hover:text-black',
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {wrongBrowser && <OpenElsewhere browser={device === 'ios' ? 'Safari' : 'Chrome'} />}

            {onInstall && thisDevice && (
              <div className="mt-5">
                <Button variant="yellow" className="w-full" onClick={onInstall}>
                  Install app now
                </Button>
                <p className="mt-4 text-sm text-[#65615D]">Or do it yourself:</p>
              </div>
            )}

            <ol className="mt-5 flex flex-col gap-4">
              {steps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-sm font-bold text-white"
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-base leading-7">{s.text}</p>
                    {s.note && <p className="text-sm leading-6 text-[#65615D]">{s.note}</p>}
                  </div>
                  {s.icon && (
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/10 bg-[#FAF9F6]"
                    >
                      {s.icon}
                    </span>
                  )}
                </li>
              ))}
            </ol>

            {/* Stays in view while the steps scroll on a small phone. */}
            <div className="sticky bottom-0 -mx-5 -mb-5 mt-2 bg-white px-5 pb-3 pt-4 sm:-mx-7 sm:-mb-7 sm:px-7 sm:pb-4">
              {onStopOffering ? (
                <>
                  <div className="flex gap-2">
                    <Button className="flex-1" onClick={onStopOffering}>
                      I’ve added it
                    </Button>
                    <Button variant="secondary" className="flex-1" onClick={onClose}>
                      Later
                    </Button>
                  </div>
                  <button
                    type="button"
                    onClick={onStopOffering}
                    className="mt-1 min-h-11 w-full text-sm font-semibold text-[#65615D] underline underline-offset-4 hover:text-black"
                  >
                    No thanks, don’t show this again
                  </button>
                </>
              ) : (
                <Button className="mb-2 w-full" onClick={onClose}>
                  Done
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

/** For a browser that can't install the app: how to get to one that can. */
function OpenElsewhere({ browser }: { browser: string }) {
  const [copied, setCopied] = useState(false);
  const address = window.location.origin;

  return (
    <Notice tone="warning" className="mt-5">
      <p className="leading-6">
        This browser can’t add the app. Copy the address, open <b>{browser}</b> and paste it there.
      </p>
      <div className="mt-2 flex items-center gap-2">
        <span className="min-w-0 flex-1 select-all break-all font-semibold text-black">{address}</span>
        <Button
          size="sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(address);
              setCopied(true);
            } catch {
              // Some apps block copying: the address can still be selected.
            }
          }}
        >
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <span role="status" className="sr-only">
        {copied ? 'Address copied' : ''}
      </span>
    </Notice>
  );
}

const svg = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: 'h-5 w-5',
} as const;

function DotsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <circle cx="12" cy="5" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="12" cy="19" r="2" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg {...svg}>
      <path d="M12 15V3M8 6.5L12 3l4 3.5M8 10H6v11h12V10h-2" />
    </svg>
  );
}

function AddIcon() {
  return (
    <svg {...svg}>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M12 8.5v7M8.5 12h7" />
    </svg>
  );
}

function InstallIcon() {
  return (
    <svg {...svg}>
      <path d="M12 4H4v12h16v-3M9 20h6M17 3v7M14 7.5l3 3 3-3" />
    </svg>
  );
}
