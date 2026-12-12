import { eq, inArray, or, sql } from 'drizzle-orm';
import { schema } from '@/lib/db';
import type { Executor } from '@/lib/utils/topic-mastery';

/**
 * Deletes a parent's account and everything in it, inside the caller's
 * transaction. Deleting the user row cascades to their sign-ins, children
 * and every child's data (exams, subjects, topics, tests, plans, sessions,
 * quiz attempts, to-dos, reports).
 *
 * Payment records are kept for the accounts, with everything that names the
 * family removed: the parent, child and school names, the link to the school
 * (school-code payments), the admin's note, and the child's name inside the
 * remark code. Their user and child links are
 * cleared here too, before the account goes, rather than left to the foreign
 * keys' ON DELETE SET NULL: a payment row changed earlier in the transaction
 * is checked again when one of its links is cleared, and depending on the
 * order Postgres runs the actions in, its child may already be gone
 * (payments_student_id_students_id_fk).
 */
export async function deleteAccount(ex: Executor, userId: string) {
  const children = ex
    .select({ id: schema.students.id })
    .from(schema.students)
    .where(eq(schema.students.parentId, userId));
  await ex
    .update(schema.payments)
    .set({
      userId: null,
      studentId: null,
      parentName: null,
      childName: null,
      schoolName: null,
      schoolId: null,
      adminNote: null,
      remarkCode: sql`'SP-DELETED-' || ${schema.payments.id}::text`,
    })
    .where(or(eq(schema.payments.userId, userId), inArray(schema.payments.studentId, children)));
  await ex.delete(schema.users).where(eq(schema.users.id, userId));
}
