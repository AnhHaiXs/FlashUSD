'use client';

import { useMutation } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { apiRequest } from '../../lib/api';

type PreviewResponse = {
  recipient: string;
  grossAmount: string;
  estimatedFee: string;
  netAmount: string;
  currency: 'USDC';
};

export default function SendPage(): ReactNode {
  const [recipient, setRecipient] = useState('arc_friend_wallet_001');
  const [amount, setAmount] = useState('5.000000');
  const [note, setNote] = useState('');
  const [preview, setPreview] = useState<PreviewResponse | null>(null);

  const previewMutation = useMutation({
    mutationFn: async () =>
      apiRequest<PreviewResponse>({
        path: '/v1/transfers/preview',
        method: 'POST',
        role: 'user',
        body: { recipient, amount, note },
      }),
    onSuccess: (data) => setPreview(data),
  });

  const confirmMutation = useMutation({
    mutationFn: async () =>
      apiRequest({
        path: '/v1/transfers',
        method: 'POST',
        role: 'user',
        idempotencyKey: `idem-web-transfer-${Date.now()}`,
        body: {
          senderAccountId: 'acct_user_001',
          recipient,
          amount,
          note,
        },
      }),
  });

  const canConfirm = useMemo(() => Boolean(preview && !confirmMutation.isPending), [preview, confirmMutation.isPending]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-8 md:px-8">
      <h1 className="font-[var(--font-heading)] text-2xl font-semibold">Send USDC</h1>
      <Card title="Transfer form">
        <div className="grid gap-3">
          <label className="text-sm font-medium text-textSecondary">
            Recipient
            <input
              value={recipient}
              onChange={(event) => setRecipient(event.target.value)}
              className="mt-1 h-10 w-full rounded-lg border px-3"
            />
          </label>
          <label className="text-sm font-medium text-textSecondary">
            Amount (USDC)
            <input
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="mt-1 h-10 w-full rounded-lg border px-3"
            />
          </label>
          <label className="text-sm font-medium text-textSecondary">
            Note
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="mt-1 h-10 w-full rounded-lg border px-3"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => previewMutation.mutate()} disabled={previewMutation.isPending}>
              {previewMutation.isPending ? 'Calculating...' : 'Preview transfer'}
            </Button>
            <Button variant="secondary" onClick={() => setPreview(null)}>
              Reset
            </Button>
          </div>
        </div>
      </Card>

      {preview ? (
        <Card title="Confirmation">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <span className="text-textMuted">Recipient</span>
            <span className="font-medium">{preview.recipient}</span>
            <span className="text-textMuted">Gross amount</span>
            <span className="font-medium">{preview.grossAmount} USDC</span>
            <span className="text-textMuted">Estimated fee</span>
            <span className="font-medium">{preview.estimatedFee} USDC</span>
            <span className="text-textMuted">Net amount</span>
            <span className="font-semibold text-brand-700">{preview.netAmount} USDC</span>
          </div>
          <Button className="mt-4 w-full" disabled={!canConfirm} onClick={() => confirmMutation.mutate()}>
            {confirmMutation.isPending ? 'Submitting transaction...' : 'Send USDC'}
          </Button>
        </Card>
      ) : null}

      {confirmMutation.data ? (
        <Card title="Result">
          <p className="text-sm text-success">Transfer submitted and confirmed.</p>
        </Card>
      ) : null}

      {previewMutation.error || confirmMutation.error ? (
        <Card>
          <p className="text-sm text-danger">{String(previewMutation.error ?? confirmMutation.error)}</p>
        </Card>
      ) : null}
    </main>
  );
}
