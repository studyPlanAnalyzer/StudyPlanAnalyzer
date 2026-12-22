import type { Event, StackFrame } from '@sentry/core';

// What an error report may contain. The app holds children's names, marks and
// topics, so a report is not cleaned of what we know is private: it is built
// again from this short list, and everything else Sentry gathered (cookies,
// headers, form values, user, breadcrumbs, local variables) is left behind.
// A new Sentry version that collects more still can't send more.

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const MAX_TEXT = 400;

/** A URL or path without its query, its hash or any id. */
export function safeUrl(url: string | undefined): string | undefined {
  return url?.split(/[?#]/)[0].replace(UUID, '[id]');
}

/**
 * An error message without the values in it. Some messages quote what they
 * were handling: JSON.parse quotes the text, Postgres the bad value, and
 * React's production errors put page text in a link's query.
 */
export function safeText(text: string | undefined): string | undefined {
  if (text === undefined) return undefined;
  // Drizzle: "Failed query: <sql with $1, $2>\nparams: <the values>".
  let out = text.split(/\s*\bparams:/)[0];
  out = out.replace(/(with value:?)[\s\S]*$/i, '$1 [text]');
  if (!/^Failed query:/.test(out))
    out = out.replace(
      /(\b(?:relation|column|constraint|table|function|property) )?"(?:[^"\\]|\\.)*("|$)/gi,
      (match, named) => (named ? match : '[text]'),
    );
  // Quoted code names ('map', 'user.name') stay; quoted text goes.
  out = out.replace(/'([^']*)'/g, (match, inner) =>
    /^[\w$.-]{0,40}$/.test(inner) ? match : '[text]',
  );
  out = out
    .replace(/(https?:\/\/[^\s?#]+)[?#]\S*/g, '$1')
    .replace(/[^\s@"'<>]+@[^\s@"'<>]+\.\w+/g, '[email]')
    .replace(UUID, '[id]')
    .replace(/\d{5,}/g, '[number]')
    .replace(/\p{Script=Devanagari}[\p{Script=Devanagari}\s]*/gu, '[text]');
  return out.slice(0, MAX_TEXT);
}

function safeFrame(f: StackFrame): StackFrame {
  return {
    filename: safeUrl(f.filename),
    function: f.function,
    module: f.module,
    lineno: f.lineno,
    colno: f.colno,
    in_app: f.in_app,
  };
}

const EXTENSION = /^(chrome|moz|safari-web)-extension:/;

/** The report to send, or null for one that says nothing about this app. */
export function safeEvent<E extends Event>(event: E): E | null {
  const errors = event.exception?.values ?? [];
  // The API client's errors are expected (offline, signed out, a form the
  // server refused) and shown to the parent; the server reports its own.
  if (errors.some((e) => e.type === 'ApiError')) return null;
  if (errors.some((e) => e.stacktrace?.frames?.some((f) => EXTENSION.test(f.filename ?? ''))))
    return null;

  const agent = event.request?.headers?.['User-Agent'];
  const safe: Event = {
    event_id: event.event_id,
    timestamp: event.timestamp,
    platform: event.platform,
    level: event.level,
    environment: event.environment,
    release: event.release,
    // 'never': Sentry must not fill in the address the report came from.
    sdk: { ...event.sdk, settings: { infer_ip: 'never' } },
    message: safeText(event.message),
    transaction: safeUrl(event.transaction),
    tags: { source: event.tags?.source },
    exception: event.exception && {
      values: errors.map((e) => ({
        type: e.type,
        value: safeText(e.value),
        mechanism: e.mechanism && { type: e.mechanism.type, handled: e.mechanism.handled },
        stacktrace: e.stacktrace && { frames: e.stacktrace.frames?.map(safeFrame) },
      })),
    },
    request: event.request && {
      url: safeUrl(event.request.url),
      headers: agent ? { 'User-Agent': agent } : undefined,
    },
  };
  return safe as E;
}
