import type { DataCollection } from '@sentry/core';

/** Where error reports go. Unset (as in development): nothing is sent. */
export const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN || undefined;

// Ask Sentry to gather as little as it can. lib/monitoring/scrub.ts is what
// guarantees the rest.
const COLLECT_NOTHING: DataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: { request: { allow: ['User-Agent'] }, response: false }, // the browser and device
  httpBodies: [],
  urlQueryParams: false,
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
  frameContextLines: 0,
};

/** Shared by the browser and the server. SENTRY_ENV and SENTRY_RELEASE are set in next.config.js. */
export const sentryOptions = {
  dsn: SENTRY_DSN,
  environment: process.env.SENTRY_ENV,
  release: process.env.SENTRY_RELEASE || undefined,
  dataCollection: COLLECT_NOTHING,
  sendClientReports: false,
  maxBreadcrumbs: 0,
};
