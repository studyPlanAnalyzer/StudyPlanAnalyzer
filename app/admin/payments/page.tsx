'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { api, getErrorMessage } from '@/lib/api-client';
import { formatInstantDateTime, formatInstantDay } from '@/lib/utils/date-utils';
import { Badge } from '@/components/ui/Badge';
import {
  PENDING_OVERDUE_HOURS,
  PENDING_SLOW_HOURS,
} from '@/lib/billing/config';

// How long a payment has been waiting to be checked. The child stays usable
// meanwhile, so nothing locks: this is only so none sits here forgotten.
function WaitingBadge({ submittedAt }: { submittedAt: string }) {
  const hours = (Date.now() - new Date(submittedAt).getTime()) / 3_600_000;
  const days = Math.floor(hours / 24);
  const waited =
    hours < 1
      ? 'under an hour'
      : hours < 24
        ? `${Math.floor(hours)} hour${Math.floor(hours) === 1 ? '' : 's'}`
        : `${days} day${days === 1 ? '' : 's'}`;
  if (hours >= PENDING_OVERDUE_HOURS)
    return <Badge tone="weak">Overdue · waiting {waited}</Badge>;
  if (hours >= PENDING_SLOW_HOURS)
    return <Badge tone="medium">Waiting {waited}</Badge>;
  return <Badge>Waiting {waited}</Badge>;
}

type StatusFilter = 'pending' | 'verified' | 'rejected' | 'all';
type MethodFilter = 'all' | 'direct' | 'school';
type MonthsFilter = 'all' | '1' | '3';

const STATUS_OPTIONS: [StatusFilter, string][] = [
  ['pending', 'Waiting'],
  ['verified', 'Verified'],
  ['rejected', 'Rejected'],
  ['all', 'All'],
];
const METHOD_OPTIONS: [MethodFilter, string][] = [
  ['all', 'Any way'],
  ['direct', 'Paid directly'],
  ['school', 'School code'],
];
const MONTHS_OPTIONS: [MonthsFilter, string][] = [
  ['all', 'Any plan'],
  ['1', '1 month'],
  ['3', '3 months'],
];

function FilterRow<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  options: [T, string][];
  value: T;
  onChange: (v: T) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
      <span className="w-16 text-xs font-bold uppercase tracking-wide text-[#8A8580]">{label}</span>
      {options.map(([v, text]) => (
        <Button
          key={v}
          size="sm"
          variant={value === v ? 'primary' : 'secondary'}
          aria-pressed={value === v}
          disabled={disabled}
          onClick={() => onChange(v)}
        >
          {text}
        </Button>
      ))}
    </div>
  );
}

interface PaymentRow {
  id: string;
  status: string;
  method: 'direct' | 'school';
  schoolPaidUntil: string | null;
  childDeleted: boolean;
  plan: string;
  months: number;
  amountRs: number;
  remarkCode: string;
  transactionId: string | null;
  parentName: string | null;
  childName: string | null;
  schoolName: string | null;
  parentEmail: string | null; // null: the account was deleted
  submittedAt: string | null;
}

export default function AdminPaymentsPage() {
  const [rows, setRows] = useState<PaymentRow[] | null>(null);
  const [status, setStatus] = useState<StatusFilter>('pending');
  const [method, setMethod] = useState<MethodFilter>('all');
  const [months, setMonths] = useState<MonthsFilter>('all');
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(() => {
    api
      .get<{ payments: PaymentRow[] }>(
        `/api/admin/payments?status=${status}&method=${method}&months=${method === 'school' ? 'all' : months}`,
      )
      .then((d) => setRows(d.payments))
      .catch((e) => setError(getErrorMessage(e, "Couldn't load payments.")));
  }, [status, method, months]);

  useEffect(() => {
    setRows(null);
    load();
  }, [load]);

  async function act(id: string, action: 'verify' | 'reject') {
    if (
      action === 'reject' &&
      !window.confirm(
        "Reject this payment? The child goes back to how it was before: locked if their paid period is over, and the parent is asked to pay again.",
      )
    )
      return;
    setBusyId(id);
    setError(null);
    try {
      await api.post(`/api/admin/payments/${id}/${action}`, {});
      load();
    } catch (e) {
      setError(getErrorMessage(e, 'That did not work.'));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-black">Payments</h1>
        <ButtonLink href="/admin/schools" size="sm" variant="secondary">
          Schools
        </ButtonLink>
      </div>
      <div className="mb-6 flex flex-col gap-2">
        <FilterRow label="Status" options={STATUS_OPTIONS} value={status} onChange={setStatus} />
        <FilterRow label="Paid" options={METHOD_OPTIONS} value={method} onChange={setMethod} />
        <FilterRow
          label="Plan"
          options={MONTHS_OPTIONS}
          value={method === 'school' ? 'all' : months}
          onChange={setMonths}
          disabled={method === 'school'}
        />
      </div>
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
      {rows === null && <p className="text-sm text-[#65615D]">Loading…</p>}
      {rows?.length === 0 && (
        <p className="text-sm text-[#65615D]">Nothing here.</p>
      )}
      <div className="flex flex-col gap-3">
        {rows?.map((p) => (
          <Card key={p.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="text-sm text-black/80">
                {p.method === 'school' ? (
                  <>
                    <p className="font-semibold text-black">
                      School code · {p.schoolName ?? 'school'} ·{' '}
                      <span className="uppercase text-[#65615D]">{p.status}</span>
                    </p>
                    <p>
                      Paid to the school. Check with {p.schoolName ?? 'the school'} that this child
                      has paid.{' '}
                      {p.schoolPaidUntil
                        ? `Covers until ${formatInstantDay(p.schoolPaidUntil, { day: 'numeric', month: 'short', year: 'numeric' })} (the school's paid time).`
                        : 'The school has no paid time yet.'}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-semibold text-black">
                      Rs {p.amountRs} · {p.months} month{p.months > 1 ? 's' : ''} ·{' '}
                      <span className="uppercase text-[#65615D]">{p.status}</span>
                    </p>
                    <p>
                      Transaction ID:{' '}
                      <b className="font-mono">{p.transactionId ?? '—'}</b>
                    </p>
                  </>
                )}
                <p>
                  Remark code: <span className="font-mono">{p.remarkCode}</span>
                </p>
                <p>
                  Parent: {p.parentName ?? '—'} ({p.parentEmail ?? 'account deleted'}) · Child:{' '}
                  {p.childName ?? '—'} · School: {p.schoolName ?? '—'}
                </p>
                {p.submittedAt && (
                  <p className="text-xs text-[#8A8580]">
                    Submitted {formatInstantDateTime(p.submittedAt)}
                  </p>
                )}
                {(p.childDeleted || (p.status === 'pending' && p.submittedAt)) && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {p.status === 'pending' && p.submittedAt && (
                      <WaitingBadge submittedAt={p.submittedAt} />
                    )}
                    {p.childDeleted && (
                      <Badge tone="neutral">Child deleted · verifying only records the payment</Badge>
                    )}
                  </div>
                )}
              </div>
              {p.status === 'pending' && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    isLoading={busyId === p.id}
                    onClick={() => act(p.id, 'verify')}
                  >
                    Verify
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busyId === p.id}
                    onClick={() => act(p.id, 'reject')}
                  >
                    Reject
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
