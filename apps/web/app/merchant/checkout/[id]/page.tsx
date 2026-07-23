'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { Button } from '../../../../components/ui/button';
import { Card } from '../../../../components/ui/card';
import { apiRequest } from '../../../../lib/api';

type PaymentIntent = {
  id: string;
  amount: string;
  status: string;
  checkoutUrl: string;
  expiresAt: string;
};

export default function CheckoutPage(): ReactNode {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const detailQuery = useQuery({
    queryKey: ['checkout-detail', id],
    queryFn: () => apiRequest<PaymentIntent>({ path: `/v1/payments/intents/${id}`, role: 'merchant' }),
  });

  const confirmMutation = useMutation({
    mutationFn: () =>
      apiRequest<PaymentIntent>({
        path: `/v1/payments/intents/${id}/confirm`,
        method: 'POST',
        role: 'user',
        idempotencyKey: `idem-checkout-confirm-${Date.now()}`,
        body: { payerAccountId: 'acct_user_001' },
      }),
    onSuccess: () => void detailQuery.refetch(),
  });

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-8 md:px-8">
      <h1 className="font-[var(--font-heading)] text-2xl font-semibold">Checkout status</h1>
      <Card>
        {detailQuery.data ? (
          <div className="grid gap-2 text-sm">
            <p>Payment intent: {detailQuery.data.id}</p>
            <p>Amount: {detailQuery.data.amount} USDC</p>
            <p>Status: {detailQuery.data.status}</p>
            <p>Expires at: {new Date(detailQuery.data.expiresAt).toLocaleString()}</p>
            <Button className="mt-3" onClick={() => confirmMutation.mutate()}>
              {confirmMutation.isPending ? 'Submitting transaction...' : 'Confirm Payment'}
            </Button>
          </div>
        ) : (
          <p>Loading checkout details...</p>
        )}
      </Card>
    </main>
  );
}
