'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { apiRequest } from '../../lib/api';

type PaymentIntent = {
  id: string;
  amount: string;
  status: string;
  checkoutUrl: string;
  createdAt: string;
};

export default function MerchantPage(): ReactNode {
  const [amount, setAmount] = useState('12.000000');

  const listQuery = useQuery({
    queryKey: ['merchant-intents'],
    queryFn: () => apiRequest<PaymentIntent[]>({ path: '/v1/payments/intents', role: 'merchant' }),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest<PaymentIntent>({
        path: '/v1/payments/intents',
        method: 'POST',
        role: 'merchant',
        idempotencyKey: `idem-merchant-${Date.now()}`,
        body: {
          merchantAccountId: 'acct_merchant_001',
          amount,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
          metadata: { source: 'merchant-dashboard' },
        },
      }),
    onSuccess: () => void listQuery.refetch(),
  });

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-8 md:px-8">
      <h1 className="font-[var(--font-heading)] text-2xl font-semibold">Merchant payment links</h1>

      <Card title="Create payment link">
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <label className="text-sm font-medium text-textSecondary">
            Amount (USDC)
            <input
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="mt-1 h-10 w-full rounded-lg border px-3"
            />
          </label>
          <Button className="self-end" onClick={() => createMutation.mutate()}>
            {createMutation.isPending ? 'Creating...' : 'Create Payment Link'}
          </Button>
        </div>
      </Card>

      <Card title="Payment intents">
        {listQuery.isLoading ? <p>Loading payment intents...</p> : null}
        {listQuery.data?.length ? (
          <div className="grid gap-3">
            {listQuery.data.map((intent) => (
              <article key={intent.id} className="rounded-xl border border-border p-3">
                <p className="text-sm text-textMuted">{intent.id}</p>
                <p className="font-medium">{intent.amount} USDC</p>
                <p className="text-sm">Status: {intent.status}</p>
                <Link
                  href={`/merchant/checkout/${intent.id}`}
                  className="mt-2 inline-block text-sm text-brand-600 underline-offset-2 hover:underline"
                >
                  Open checkout simulation
                </Link>
              </article>
            ))}
          </div>
        ) : null}
        {!listQuery.isLoading && !listQuery.data?.length ? <p>No payment intents yet.</p> : null}
      </Card>
    </main>
  );
}
