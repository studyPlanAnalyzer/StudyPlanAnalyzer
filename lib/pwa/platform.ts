// The cream behind every page. The status and navigation bars match it, so the
// phone's bars read as part of the page. A light colour, so Android draws dark
// icons on them by itself.
export const PWA_BACKGROUND = '#FAF9F6';
export const PWA_THEME = PWA_BACKGROUND;

/**
 * Remembers that the person installed the app or chose not to. A new name since
 * the install guide: "Not now" on the old bar (sp_install_dismissed) isn't a no
 * to the guide.
 */
export const INSTALL_DISMISSED_KEY = 'sp_install_declined';

/** Remembers, for this visit, where the install guide has opened by itself. */
export const INSTALL_GUIDE_SEEN_KEY = 'sp_install_guide_seen';

/** Sent on `window` to open the install guide (components/pwa/InstallGuide.tsx). */
export const OPEN_INSTALL_GUIDE = 'openinstallguide';

/**
 * When the install guide opens by itself: once when someone arrives on the
 * website, and once when they reach the signed-in app ('site' and 'app'). Null:
 * not here, because they are signing in, filling in the setup form or paying.
 */
export function installGuideArea(pathname: string): 'site' | 'app' | null {
  if (/^\/(login|signup|onboarding|admin)(\/|$)/.test(pathname)) return null;
  if (/^\/students\/[^/]+\/pay(\/|$)/.test(pathname)) return null;
  return /^\/(dashboard|students|account)(\/|$)/.test(pathname) ? 'app' : 'site';
}

// Chrome can offer installing before React has started, so an inline script in
// the root layout holds on to the event until PwaPrompts is ready. preventDefault
// keeps Chrome's own banner away. Old-style JavaScript, like OldBrowserNotice.
export const CAPTURE_INSTALL_PROMPT =
  "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__installPrompt=e;window.dispatchEvent(new Event('installpromptready'))});";

/**
 * Safari itself on an iPhone or iPad. Not Chrome, Firefox, Edge or Opera on
 * iOS, and not an app's built-in browser (Facebook, Messenger, ...), whose
 * User-Agent has no "Version/... Safari/...". iPadOS Safari calls itself a Mac,
 * but no Mac has a touch screen.
 */
export function isIosSafari(
  userAgent: string,
  platform: string,
  maxTouchPoints: number,
): boolean {
  const ios =
    /iPhone|iPad|iPod/.test(userAgent) ||
    (platform === 'MacIntel' && maxTouchPoints > 1);
  return (
    ios &&
    /Version\/[\d.]+.*Safari\//.test(userAgent) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS/.test(userAgent)
  );
}

export type InstallDevice = 'android' | 'ios' | 'computer';

/**
 * Which steps the install guide shows first, and whether this browser can
 * follow them. On an iPhone that takes Safari; on Android, any browser except
 * the one built into another app (Facebook, Messenger, TikTok, ...), which has
 * no "Add to Home screen".
 */
export function installTarget(
  userAgent: string,
  platform: string,
  maxTouchPoints: number,
): { device: InstallDevice; canInstallHere: boolean } {
  if (/Android/.test(userAgent))
    return {
      device: 'android',
      canInstallHere: !/; wv\)|FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|Viber|Line\//.test(userAgent),
    };
  if (/iPhone|iPad|iPod/.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1))
    return {
      device: 'ios',
      // Some apps' browsers add their own name after a full Safari one.
      canInstallHere:
        isIosSafari(userAgent, platform, maxTouchPoints) &&
        !/FBAN|FBAV|Instagram|TikTok|musical_ly|Viber|Line\/|GSA\//.test(userAgent),
    };
  return { device: 'computer', canInstallHere: true };
}
