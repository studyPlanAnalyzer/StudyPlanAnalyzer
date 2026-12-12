import { NextRequest, NextResponse } from 'next/server';
import { and, desc, eq, isNotNull, isNull, ne, type SQL } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import {
  forbiddenResponse,
  getUserFromRequest,
  unauthorizedResponse,
} from '@/lib/auth/middleware';
import { withErrorHandling } from '@/lib/api/handler';

const STATUSES = ['pending', 'verified', 'rejected', 'all'] as const;
const METHODS = ['all', 'direct', 'school'] as const;
const MONTHS = ['all', '1', '3'] as const;

function pick<T extends readonly string[]>(value: string | null, options: T): T[number] {
  return options.includes(value ?? '') ? (value as T[number]) : options[0];
}

/**
 * Payments for an admin to check, the latest 200 that match:
 *
 * - ?status=pending (default) what is waiting, oldest first; verified,
 *   rejected, or all (any status, newest first)
 * - ?method=all (default), direct (paid to us, with a transaction id) or
 *   school (a school's reference code)
 * - ?months=all (default), 1 or 3: the plan paid for (direct payments only)
 */
export const GET = withErrorHandling(async (req: NextRequest) => {
  const user = await getUserFromRequest(req);
  if (!user) return unauthorizedResponse();
  if (!user.isAdmin) return forbiddenResponse();

  const params = req.nextUrl.searchParams;
  const status = pick(params.get('status'), STATUSES);
  const method = pick(params.get('method'), METHODS);
  const months = pick(params.get('months'), MONTHS);

  const filters: SQL[] = [];
  if (status !== 'all') filters.push(eq(schema.payments.status, status));
  if (method === 'school') filters.push(isNotNull(schema.payments.schoolId));
  if (method === 'direct')
    filters.push(isNull(schema.payments.schoolId), ne(schema.payments.plan, 'school'));
  if (months !== 'all') filters.push(eq(schema.payments.months, Number(months)));

  const rows = await db
    .select({
      payment: schema.payments,
      parentEmail: schema.users.email,
      accountName: schema.users.name,
      schoolPaidUntil: schema.schools.paidUntil,
    })
    .from(schema.payments)
    // Left joins: payments of a deleted account are kept (names removed),
    // and a direct payment has no school.
    .leftJoin(schema.users, eq(schema.users.id, schema.payments.userId))
    .leftJoin(schema.schools, eq(schema.schools.id, schema.payments.schoolId))
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(
      status === 'pending' ? schema.payments.submittedAt : desc(schema.payments.createdAt),
    )
    .limit(200);

  return NextResponse.json({
    payments: rows.map((r) => ({
      ...r.payment,
      method: r.payment.schoolId || r.payment.plan === 'school' ? 'school' : 'direct',
      parentEmail: r.parentEmail,
      accountName: r.accountName,
      schoolPaidUntil: r.schoolPaidUntil,
      // The child was deleted after paying (the account still exists):
      // verifying records the money, with no child to unlock.
      childDeleted: r.payment.studentId === null && r.payment.userId !== null,
    })),
  });
});
