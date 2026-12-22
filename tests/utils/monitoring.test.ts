import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Event } from '@sentry/core';
import { safeEvent, safeText, safeUrl } from '@/lib/monitoring/scrub';

const ID = '3f2b8c1e-1d2a-4b5c-8d9e-0a1b2c3d4e5f';

describe('error reports: messages', () => {
  const cases: [string, string, string][] = [
    ['Drizzle values', `Failed query: insert into "students" ("name") values ($1)\nparams: Riya Sharma,8`, 'Failed query: insert into "students" ("name") values ($1)'],
    ['JSON text', `Unexpected token 'R', "Riya Sharma" is not valid JSON`, `Unexpected token 'R', [text] is not valid JSON`],
    ['Postgres value', 'invalid input syntax for type integer: "Riya"', 'invalid input syntax for type integer: [text]'],
    ['unfinished quote', 'bad text "Riya Sha', 'bad text [text]'],
    ['email', 'no account for riya.s@example.com here', 'no account for [email] here'],
    ['id and phone', `student ${ID} 9841234567`, 'student [id] [number]'],
    ['React page text', 'Minified React error #418; visit https://react.dev/errors/418?args[]=Riya&args[]=x for the full message', 'Minified React error #418; visit https://react.dev/errors/418 for the full message'],
    ['rejected value', 'Non-Error promise rejection captured with value: Riya\nSharma', 'Non-Error promise rejection captured with value: [text]'],
    ['Nepali text', 'bad name रिया शर्मा', 'bad name [text]'],
    ['selector', `'#Riya Sharma' is not a valid selector`, '[text] is not a valid selector'],
  ];
  for (const [name, input, expected] of cases)
    it(`leaves out: ${name}`, () => assert.equal(safeText(input), expected));

  it('keeps what is needed to fix the error', () => {
    for (const text of [
      "Cannot read properties of undefined (reading 'name')",
      'relation "study_plans" does not exist',
      'column "exam_id" does not exist',
    ])
      assert.equal(safeText(text), text);
  });
  it('takes ids, queries and hashes out of a URL', () =>
    assert.equal(safeUrl(`https://x.app/students/${ID}/plan?name=Riya#top`), 'https://x.app/students/[id]/plan'));
});

describe('error reports: what is sent', () => {
  const full = (type = 'TypeError', filename = 'https://x.app/_next/a.js'): Event => ({
    event_id: 'e1',
    environment: 'production',
    user: { email: 'SECRET', ip_address: 'SECRET' },
    extra: { form: 'SECRET' },
    contexts: { form: { marks: 'SECRET' } },
    breadcrumbs: [{ message: 'SECRET' }],
    tags: { source: 'window', child: 'SECRET' },
    server_name: 'SECRET',
    request: {
      url: `https://x.app/students/${ID}?child=SECRET`,
      cookies: { a: 'SECRET' },
      data: 'SECRET',
      query_string: 'SECRET',
      headers: { 'User-Agent': 'Safari', Cookie: 'SECRET', Referer: 'SECRET' },
    },
    exception: {
      values: [{
        type,
        value: 'x is not a function',
        mechanism: { type: 'generic', handled: true, data: { a: 'SECRET' } },
        stacktrace: { frames: [{ filename, function: 'save', lineno: 3, vars: { name: 'SECRET' }, context_line: 'SECRET' }] },
      }],
    },
  });

  it('nothing outside the allowed list', () => {
    const sent = JSON.stringify(safeEvent(full()));
    assert.doesNotMatch(sent, /SECRET/);
    assert.doesNotMatch(sent, new RegExp(ID));
  });
  it('still says what broke, where, and on what', () => {
    const e = safeEvent(full())!;
    assert.equal(e.exception?.values?.[0].type, 'TypeError');
    assert.equal(e.exception?.values?.[0].stacktrace?.frames?.[0].lineno, 3);
    assert.equal(e.request?.url, 'https://x.app/students/[id]');
    assert.deepEqual(e.request?.headers, { 'User-Agent': 'Safari' });
    assert.equal(e.environment, 'production');
    assert.equal(e.tags?.source, 'window');
  });
  it('asks Sentry not to fill in the IP address', () =>
    assert.equal((safeEvent(full())!.sdk as any).settings.infer_ip, 'never'));
  it('skips messages already shown to the parent, and browser extensions', () => {
    assert.equal(safeEvent(full('ApiError')), null);
    assert.equal(safeEvent(full('TypeError', 'chrome-extension://abc/x.js')), null);
  });
});
