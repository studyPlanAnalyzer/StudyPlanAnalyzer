import {
  BrowserClient,
  defaultStackParser,
  httpContextIntegration,
  linkedErrorsIntegration,
  makeFetchTransport,
  Scope,
} from '@sentry/browser';
import { sentryOptions } from './options';
import { safeEvent } from './scrub';

// Loaded only once something has gone wrong (lib/monitoring/client.ts). The
// client is built by hand so that only these parts of Sentry are downloaded.
const client = new BrowserClient({
  ...sentryOptions,
  transport: makeFetchTransport,
  stackParser: defaultStackParser,
  integrations: [linkedErrorsIntegration(), httpContextIntegration()],
  beforeSend: safeEvent,
});
const scope = new Scope();
scope.setClient(client);
client.init();

export function send(err: unknown, source: string) {
  const own = scope.clone();
  own.setTag('source', source);
  own.captureException(err, { mechanism: { type: source, handled: false } });
}
