import { SENTRY_DSN, sentryOptions } from './options';
import { safeEvent } from './scrub';

/**
 * Sends one server error to Sentry and waits until it has gone. Sentry is
 * loaded on the first error, so it adds nothing to a normal start. Never
 * throws: a failed report must not break the request it is about.
 */
export async function sendServerError(err: unknown, source: string, route?: string): Promise<void> {
  if (!SENTRY_DSN) return;
  try {
    const Sentry = await import('@sentry/node');
    if (!Sentry.getClient())
      Sentry.init({
        ...sentryOptions,
        // Errors only: none of the parts that watch requests or the database.
        defaultIntegrations: false,
        integrations: [Sentry.linkedErrorsIntegration()],
        beforeSend: safeEvent,
      });
    Sentry.captureException(err, {
      mechanism: { type: source, handled: false },
      captureContext: (scope) => {
        scope.setTag('source', source);
        if (route) scope.setTransactionName(route);
        return scope;
      },
    });
    await Sentry.flush(2000);
  } catch (e) {
    console.error('[monitoring] report not sent:', e instanceof Error ? e.name : 'error');
  }
}
