import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'crypto';
import { NextRequest } from 'next/server';
import { SKIP_DB, setupTestDb, closeTestDb } from './helpers';

// The payment flow: a school code waits for an admin like a payment made
// directly, the admin list's filters, and a deleted child's payment.

type Who = 'parent' | 'admin';
type Handler = (req: NextRequest, props: { params: Promise<object> }) => Promise<Response>;

describe('payment flow', { skip: SKIP_DB }, () => {
  let ctx: Awaited<ReturnType<typeof setupTestDb>>;
  const ids = { parent: randomUUID(), admin: randomUUID(), school: randomUUID() };
  const cookie = { parent: '', admin: '' };
  const SCHOOL_CODE = 'SCH-TEST-AAAA';
  const schoolUntil = new Date(Date.now() + 90 * 864e5);

  const call = (
    handler: Handler,
    url: string,
    o: { method?: string; body?: unknown; who?: Who; params?: object } = {},
  ) =>
    handler(
      new NextRequest(`https://app.example.test${url}`, {
        method: o.method ?? 'GET',
        headers: { cookie: cookie[o.who ?? 'parent'], 'content-type': 'application/json' },
        body: o.body === undefined ? undefined : JSON.stringify(o.body),
      }),
      { params: Promise.resolve(o.params ?? {}) },
    );

  const newChild = async (name: string) => {
    const id = randomUUID();
    await ctx.db.insert(ctx.schema.students).values({ id, parentId: ids.parent, name, grade: '6' });
    return id;
  };
  const childRow = async (id: string) =>
    (await ctx.db.select().from(ctx.schema.students).where(ctx.sql`id = ${id}`))[0];
  const open = async (id: string) => {
    const student = await import('@/app/api/students/[id]/route');
    return (await call(student.GET as Handler, '/x', { params: { id } })).status;
  };
  const submitCode = async (studentId: string, code = SCHOOL_CODE) => {
    const route = await import('@/app/api/billing/school-code/route');
    return call(route.POST as Handler, '/x', { method: 'POST', body: { studentId, code } });
  };
  const payDirect = async (studentId: string, plan: 'monthly' | 'term', transactionId: string) => {
    const start = await import('@/app/api/billing/payments/route');
    const submit = await import('@/app/api/billing/payments/[id]/route');
    const started = await (await call(start.POST as Handler, '/x', {
      method: 'POST', body: { studentId, plan },
    })).json();
    const res = await call(submit.PUT as Handler, '/x', {
      method: 'PUT', params: { id: started.paymentId },
      body: { transactionId, parentName: 'Ramesh', childName: 'Child', schoolName: 'Bal Vikas' },
    });
    assert.equal(res.status, 200);
    return started.paymentId as string;
  };
  const list = async (q: string) => {
    const route = await import('@/app/api/admin/payments/route');
    return (await (await call(route.GET as Handler, `/api/admin/payments${q}`, { who: 'admin' })).json()).payments as {
      id: string; studentId: string | null; method: string; plan: string; months: number;
      schoolPaidUntil: string | null; childDeleted: boolean;
    }[];
  };
  const verify = async (id: string) => {
    const route = await import('@/app/api/admin/payments/[id]/verify/route');
    return call(route.POST as Handler, '/x', { method: 'POST', who: 'admin', params: { id } });
  };
  const reject = async (id: string) => {
    const route = await import('@/app/api/admin/payments/[id]/reject/route');
    return call(route.POST as Handler, '/x', { method: 'POST', who: 'admin', params: { id }, body: {} });
  };

  before(async () => {
    process.env.ADMIN_EMAILS = 'admin@gmail.com';
    ctx = await setupTestDb();
    const { db, schema } = ctx;
    const { signAccessToken } = await import('@/lib/auth/jwt');
    const { accessCookie } = await import('@/lib/auth/cookies');
    await db.insert(schema.users).values([
      { id: ids.parent, googleId: 'g-parent', name: 'Ramesh', email: 'ramesh@gmail.com' },
      { id: ids.admin, googleId: 'g-admin', name: 'Admin', email: 'admin@gmail.com', isAdmin: true },
    ]);
    await db.insert(schema.schools).values({
      id: ids.school, name: 'Bal Vikas', referenceCode: SCHOOL_CODE, paidUntil: schoolUntil,
    });
    for (const who of ['parent', 'admin'] as const) {
      const [s] = await db.insert(schema.userSessions)
        .values({ userId: ids[who], expiresAt: new Date(Date.now() + 864e5) })
        .returning({ id: schema.userSessions.id });
      cookie[who] = `${accessCookie().name}=${signAccessToken({ userId: ids[who], role: who, sid: s.id })}`;
    }
  });
  after(closeTestDb);

  test('a school code waits for an admin; the child can be used meanwhile', async () => {
    const sita = await newChild('Sita');
    assert.equal(await open(sita), 402); // never paid

    const res = await submitCode(sita, ' sch test aaaa ');
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: 'pending', schoolName: 'Bal Vikas' });

    // Not covered yet: waiting, like a payment made directly.
    const child = await childRow(sita);
    assert.equal(child.paymentStatus, 'pending');
    assert.equal(child.paidUntil, null);
    assert.equal(child.schoolId, null);
    assert.equal(await open(sita), 200);

    const [p] = await ctx.db.select().from(ctx.schema.payments).where(ctx.sql`student_id = ${sita}`);
    assert.equal(p.status, 'pending');
    assert.equal(p.plan, 'school');
    assert.equal(p.schoolId, ids.school);
    assert.equal(p.amountRs, 0);
    assert.equal(p.transactionId, null);
    assert.equal(p.childName, 'Sita');
    assert.equal(p.parentName, 'Ramesh');
    assert.match(p.remarkCode, /^SP-SITA-/);

    // A second code while it waits: refused.
    assert.equal((await submitCode(sita)).status, 409);

    // Verified: covered through the school, until its paid-until date.
    assert.equal((await verify(p.id)).status, 200);
    const after = await childRow(sita);
    assert.equal(after.paymentStatus, 'school');
    assert.equal(after.schoolId, ids.school);
    assert.equal(after.paidUntil?.getTime(), schoolUntil.getTime());
    assert.equal(await open(sita), 200);
  });

  test('a rejected school code puts the child back as it was', async () => {
    const hari = await newChild('Hari');
    assert.equal((await submitCode(hari)).status, 200);
    const [p] = await ctx.db.select().from(ctx.schema.payments).where(ctx.sql`student_id = ${hari}`);
    assert.equal((await reject(p.id)).status, 200);
    const child = await childRow(hari);
    assert.equal(child.paymentStatus, 'rejected');
    assert.equal(child.paidUntil, null);
    assert.equal(await open(hari), 402);
  });

  test("verifying a school code is refused once the school's paid time has ended", async () => {
    const gita = await newChild('Gita');
    assert.equal((await submitCode(gita)).status, 200);
    const [p] = await ctx.db.select().from(ctx.schema.payments).where(ctx.sql`student_id = ${gita}`);
    await ctx.db.execute(ctx.sql`update schools set paid_until = now() - interval '1 day' where id = ${ids.school}`);
    const res = await verify(p.id);
    assert.equal(res.status, 409);
    assert.match((await res.json()).error, /Bal Vikas's paid time has ended/);
    // Nothing changed: still waiting, the child still usable.
    assert.equal((await childRow(gita)).paymentStatus, 'pending');
    await ctx.db.execute(ctx.sql`update schools set paid_until = ${schoolUntil.toISOString()} where id = ${ids.school}`);
    assert.equal((await verify(p.id)).status, 200);
  });

  test('admin list: filter by status, by how it was paid, and by plan', async () => {
    const ram = await newChild('Ram');
    const shyam = await newChild('Shyam');
    const monthly = await payDirect(ram, 'monthly', 'FT-PF-001');
    const term = await payDirect(shyam, 'term', 'FT-PF-002');

    const waiting = await list('');
    assert.deepEqual(waiting.map((p) => p.id).sort(), [monthly, term].sort());
    assert.ok(waiting.every((p) => p.method === 'direct'));

    const school = await list('?status=all&method=school');
    assert.ok(school.length >= 3);
    assert.ok(school.every((p) => p.method === 'school' && p.plan === 'school'));
    assert.ok(school.every((p) => p.schoolPaidUntil !== null));

    const direct = await list('?status=all&method=direct');
    assert.ok(direct.every((p) => p.method === 'direct'));
    assert.ok(direct.some((p) => p.id === monthly) && direct.some((p) => p.id === term));

    assert.deepEqual((await list('?months=1')).map((p) => p.id), [monthly]);
    assert.deepEqual((await list('?months=3')).map((p) => p.id), [term]);
    assert.deepEqual((await list('?status=verified&method=school')).length, 2);
    assert.deepEqual((await list('?status=rejected')).map((p) => p.plan), ['school']);

    // Unknown values fall back to the defaults.
    assert.deepEqual((await list('?status=nope&method=nope&months=7')).map((p) => p.id).sort(), [monthly, term].sort());
    for (const id of [monthly, term]) assert.equal((await verify(id)).status, 200);
  });

  test("a deleted child's waiting payment stays to be verified", async () => {
    const mina = await newChild('Mina');
    const paid = await payDirect(mina, 'monthly', 'FT-PF-003');
    const student = await import('@/app/api/students/[id]/route');
    assert.equal((await call(student.DELETE as Handler, '/x', { method: 'DELETE', params: { id: mina } })).status, 200);

    const [row] = (await list('')).filter((p) => p.id === paid);
    assert.ok(row, 'still waiting');
    assert.equal(row.studentId, null);
    assert.equal(row.childDeleted, true);
    assert.equal((await verify(paid)).status, 200);
    const [p] = await ctx.db.select().from(ctx.schema.payments).where(ctx.sql`id = ${paid}`);
    assert.equal(p.status, 'verified');
  });
});
