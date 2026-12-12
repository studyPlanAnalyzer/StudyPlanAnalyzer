import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import {
  forbiddenResponse,
  getUserFromRequest,
  unauthorizedResponse,
} from '@/lib/auth/middleware';
import { RequestError, withErrorHandling } from '@/lib/api/handler';
import { addMonths } from '@/lib/billing/state';

/**
 * The payment was checked and is good. Paid directly: the child is paid for
 * the plan's months, counted from now. Paid to a school (a school code): the
 * child is covered through the school, until the school's paid-until date,
 * which must still be ahead (add the school's paid time first). If the child
 * was deleted meanwhile, the payment is still marked verified (the money was
 * received) and there is no child to update.
 */
export const POST = withErrorHandling(
  async (req: NextRequest, props: { params: Promise<{ id: string }> }) => {
    const params = await props.params;
    const user = await getUserFromRequest(req);
    if (!user) return unauthorizedResponse();
    if (!user.isAdmin) return forbiddenResponse();

    const result = await db.transaction(async (tx) => {
      const now = new Date();
      const [payment] = await tx
        .update(schema.payments)
        .set({ status: 'verified', reviewedAt: now, reviewedBy: user.id })
        .where(
          and(
            eq(schema.payments.id, params.id),
            eq(schema.payments.status, 'pending'),
          ),
        )
        .returning();
      if (!payment) return null;
      let paidUntil: Date | null = null;
      if (payment.schoolId) {
        const [school] = await tx
          .select()
          .from(schema.schools)
          .where(eq(schema.schools.id, payment.schoolId))
          .limit(1);
        if (!school?.paidUntil || school.paidUntil.getTime() <= now.getTime())
          throw new RequestError(
            `${school?.name ?? 'The school'}'s paid time has ended. Add its paid time on the Schools page first, or reject this payment.`,
            409,
          );
        paidUntil = school.paidUntil;
        if (payment.studentId)
          await tx
            .update(schema.students)
            .set({ paidUntil, paymentStatus: 'school', schoolId: school.id, updatedAt: now })
            .where(eq(schema.students.id, payment.studentId));
      } else if (payment.studentId) {
        paidUntil = addMonths(now, payment.months);
        await tx
          .update(schema.students)
          .set({ paidUntil, paymentStatus: 'verified', updatedAt: now })
          .where(eq(schema.students.id, payment.studentId));
      }
      return { payment, paidUntil };
    });
    if (!result)
      return NextResponse.json(
        { error: 'This payment is not waiting to be checked.' },
        { status: 409 },
      );
    return NextResponse.json({
      payment: result.payment,
      paidUntil: result.paidUntil?.toISOString() ?? null,
    });
  },
);
