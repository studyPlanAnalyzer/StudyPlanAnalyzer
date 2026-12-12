import { db } from '@/lib/db';
import type { Executor } from '@/lib/utils/topic-mastery';

/**
 * Runs independent queries on `ex`: together on the pool (each takes its own
 * connection), one after another on a transaction. A transaction is a single
 * connection, and pg refuses a query started while another is still running
 * on it (deprecated in pg 8, an error in pg 9).
 *
 *   const [a, b] = await queriesOn(ex, () => ex.select()..., () => loadB(ex));
 */
export async function queriesOn<T extends readonly unknown[]>(
  ex: Executor,
  ...queries: { [K in keyof T]: () => PromiseLike<T[K]> }
): Promise<T> {
  if (ex === db) return (await Promise.all(queries.map((q) => q()))) as unknown as T;
  const results: unknown[] = [];
  for (const q of queries) results.push(await q());
  return results as unknown as T;
}
