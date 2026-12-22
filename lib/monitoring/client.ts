import { SENTRY_DSN } from './options';

// Reports errors from the browser. Sentry itself is downloaded only when the
// first error happens, so a parent whose app works never downloads it.

const MAX_REPORTS = 5; // per page load, so a repeating error can't use up the month
const seen = new WeakSet<object>();
let sent = 0;

export function reportClientError(err: unknown, source: string) {
  if (!SENTRY_DSN || !err || sent >= MAX_REPORTS) return;
  if (typeof err === 'object') {
    if (seen.has(err)) return;
    seen.add(err);
    // A server error passed on to the page: the server has reported it.
    if ('digest' in err && err.digest) return;
  }
  sent += 1;
  import('./browser').then(
    (m) => m.send(err, source),
    () => {}, // offline, or the file is gone after a new release
  );
}

export function watchForErrors() {
  if (!SENTRY_DSN) return;
  // No error object: another site's script, which the browser won't describe.
  window.addEventListener('error', (e) => reportClientError(e.error, 'window'));
  window.addEventListener('unhandledrejection', (e) => reportClientError(e.reason, 'promise'));
}
