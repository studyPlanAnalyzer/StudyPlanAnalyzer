import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/lib/db';
import { and, eq, lte } from 'drizzle-orm';
import { getAuthUserId, unauthorizedResponse } from '@/lib/auth/middleware';
import { computeStreaks, dayCompletions, sessionDone } from '@/lib/utils/streak';
import type { DayCompletion } from '@/lib/types/todo';
import { withErrorHandling } from '@/lib/api/handler';
import { requireChildAccess } from '@/lib/billing/guard';
import { addDays, appToday, toDateString, todayKey } from '@/lib/utils/date-utils';

export const GET = withErrorHandling(
  async (req: NextRequest, props: { params: Promise<{ id: string }> }) => {
    const params = await props.params;
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    const denied = await requireChildAccess(params.id, userId, {
      requireOwner: true,
    });
    if (denied) return denied;

    const today = todayKey();
    const [rows, sessionRows] = await Promise.all([
      db
        .select({
          todoDate: schema.todos.todoDate,
          isCompleted: schema.todos.isCompleted,
        })
        .from(schema.todos)
        .where(eq(schema.todos.studentId, params.id)),
      // The study sessions on Today up to today, from every plan the child
      // has had (optional ones never held a day open).
      db
        .select({
          date: schema.studySessions.scheduledDate,
          status: schema.studySessions.status,
        })
        .from(schema.studySessions)
        .innerJoin(schema.studyPlans, eq(schema.studyPlans.id, schema.studySessions.planId))
        .where(
          and(
            eq(schema.studyPlans.studentId, params.id),
            eq(schema.studySessions.isFiller, false),
            lte(schema.studySessions.scheduledDate, today),
          ),
        ),
    ]);

    // A day counts towards the streak only when every to-do is ticked and
    // every study session is done (lib/utils/streak.ts).
    const days = dayCompletions(
      rows.map((r) => ({ date: r.todoDate, done: r.isCompleted })),
      sessionRows.map((r) => ({ date: r.date, done: sessionDone(r.status) })),
    );
    const { currentStreak, longestStreak } = computeStreaks(days, today);

    // Today's to-dos alone: shown beside the to-do list.
    const todaysTodos = rows.filter((r) => r.todoDate === today);
    const todayCompletionRate =
      todaysTodos.length > 0
        ? Math.round((todaysTodos.filter((r) => r.isCompleted).length / todaysTodos.length) * 100)
        : 0;

    // The last 7 days as the streak sees them: to-dos and sessions together.
    const byDate = new Map(days.map((d) => [d.date, d]));
    const last7Days: DayCompletion[] = Array.from({ length: 7 }, (_, i) => {
      const key = toDateString(addDays(appToday(), -i));
      const entry = byDate.get(key);
      return { date: key, total: entry?.total ?? 0, completed: entry?.completed ?? 0 };
    }).reverse();

    return NextResponse.json({
      currentStreak,
      longestStreak,
      todayCompletionRate,
      last7Days,
    });
  },
);
