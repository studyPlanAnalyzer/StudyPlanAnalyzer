'use client';

import { OPEN_INSTALL_GUIDE } from '@/lib/pwa/platform';

/** Opens the install guide popup, which PwaPrompts holds on every page. */
export function InstallGuideButton({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_INSTALL_GUIDE))}
    >
      {children}
    </button>
  );
}
