import { after, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { withDevToday } from '@/lib/dev-clock';
import { sendServerError } from '@/lib/monitoring/server';
import { safeUrl } from '@/lib/monitoring/scrub';

const NETWORK_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ENOTFOUND',
  'EAI_AGAIN',
  'EPIPE',
  'ETIMEDOUT',
  'CONNECTION_ERROR',
]);

// Postgres: 08xxx = connection exceptions, 57P01/57P02/57P03 = server shutting down,
// 53300 = too many connections.
function isPgConnectionCode(code?: string) {
  return (
    !!code &&
    (code.startsWith('08') ||
      ['57P01', '57P02', '57P03', '53300'].includes(code))
  );
}

/** Drizzle wraps driver errors in `.cause`, so inspect the whole chain. */
function errorChain(err: unknown): any[] {
  const out: any[] = [];
  let cur: any = err;
  for (let i = 0; cur && i < 5; i++) {
    out.push(cur);
    cur = cur.cause;
  }
  return out;
}

function isDbUnreachable(chain: any[]) {
  return chain.some((e) => {
    const msg = String(e?.message ?? '').toLowerCase();
    return (
      NETWORK_CODES.has(e?.code) ||
      isPgConnectionCode(e?.code) ||
      msg.includes('timeout exceeded when trying to connect') ||
      msg.includes('connection terminated') ||
      msg.includes('connection timeout') ||
      msg.includes('the database system is starting up') ||
      msg.includes('client has encountered a connection error')
    );
  });
}

function isDbQueryTimeout(chain: any[]) {
  return chain.some((e) => {
    const msg = String(e?.message ?? '').toLowerCase();
    return (
      e?.code === '57014' ||
      msg.includes('query read timeout') ||
      msg.includes('statement timeout')
    );
  });
}

/**
 * Logs an error without the values it was handling. Drizzle's query errors
 * put every parameter in their message (password hashes, token hashes,
 * personal data), so each error in the chain is logged as its name, its
 * Postgres code and its message with the parameters cut off. The error is also
 * reported to Sentry, which gets even less (lib/monitoring/scrub.ts).
 */
export function logError(label: string, err: unknown, route?: string) {
  const summary = errorChain(err).map((e) => ({
    name: e?.name,
    code: e?.code,
    message: String(e?.message ?? e).split('\nparams:')[0],
  }));
  console.error(label, JSON.stringify(summary));

  const report = () => sendServerError(err, 'api', route);
  try {
    after(report); // sent once the answer has gone out, so nobody waits for it
  } catch {
    void report(); // not inside a request
  }
}

/**
 * A problem with the request that a check found partway through (often
 * inside a transaction, which is rolled back): answered with its message and
 * status instead of a 500.
 */
export class RequestError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export function errorResponse(err: unknown, route?: string) {
  const chain = errorChain(err);

  if (err instanceof RequestError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }

  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        error: 'Some of the information entered is invalid.',
        code: 'VALIDATION',
        details: err.flatten(),
      },
      { status: 400 },
    );
  }

  if (err instanceof SyntaxError) {
    return NextResponse.json(
      {
        error: "We couldn't read that request. Please refresh and try again.",
        code: 'BAD_JSON',
      },
      { status: 400 },
    );
  }

  // A malformed id in the URL or query (e.g. /api/students/abc) can't name
  // anything, so it is answered like any id that doesn't exist.
  if (
    chain.some(
      (e) => e?.code === '22P02' && /\buuid\b/i.test(String(e?.message ?? '')),
    )
  ) {
    return NextResponse.json(
      { error: 'Not found.', code: 'NOT_FOUND' },
      { status: 404 },
    );
  }

  if (chain.some((e) => e?.code === '23505')) {
    return NextResponse.json(
      { error: 'That already exists.', code: 'DUPLICATE' },
      { status: 409 },
    );
  }

  if (isDbQueryTimeout(chain)) {
    logError('[api] DB query timeout:', err, route);
    return NextResponse.json(
      {
        error: 'The server took too long to respond. Please try again.',
        code: 'DB_TIMEOUT',
      },
      { status: 504 },
    );
  }

  if (isDbUnreachable(chain)) {
    logError('[api] DB unreachable:', err, route);
    return NextResponse.json(
      {
        error:
          "We're having trouble reaching our servers. Please check your connection and try again in a moment.",
        code: 'DB_UNAVAILABLE',
      },
      { status: 503 },
    );
  }

  logError('[api] Unhandled error:', err, route);
  return NextResponse.json(
    {
      error: 'Something went wrong on our side. Please try again.',
      code: 'INTERNAL',
    },
    { status: 500 },
  );
}

/** "GET /api/students/[id]" for a report: the ids and the query are left out. */
function routeOf(req: unknown): string | undefined {
  return req instanceof Request
    ? `${req.method} ${safeUrl(new URL(req.url).pathname)}`
    : undefined;
}

/**
 * Wrap a route handler so any thrown error becomes a consistent JSON response:
 *   { error: string (safe for users), code: string, details?: unknown }
 *
 * Works with or without the second (params) argument. On a preview
 * deployment it also runs the handler in the dev clock's fake day for this
 * browser (lib/dev-clock.ts); elsewhere that does nothing.
 */
export function withErrorHandling<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
) {
  return async (...args: Args): Promise<Response> =>
    withDevToday(args[0], async () => {
      try {
        return await handler(...args);
      } catch (err) {
        return errorResponse(err, routeOf(args[0]));
      }
    });
}
