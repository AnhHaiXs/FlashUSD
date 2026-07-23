'use client';

import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { apiRequest } from '../../lib/api';

type Overview = {
  transferTotal: number;
  paymentTotal: number;
  webhookPending: number;
};

export default function AdminPage(): ReactNode {
  const [keyword, setKeyword] = useState('');

  const overviewQuery = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => apiRequest<Overview>({ path: '/v1/admin/overview', role: 'admin' }),
  });

  const searchQuery = useQuery({
    queryKey: ['admin-search', keyword],
    queryFn: () =>
      apiRequest<Array<Record<string, unknown>>>({
        path: `/v1/admin/transactions/search?q=${encodeURIComponent(keyword)}`,
        role: 'admin',
      }),
  });

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 md:px-8">
      <h1 className="font-[var(--font-heading)] text-2xl font-semibold">Operations overview</h1>
      <section className="grid gap-3 md:grid-cols-3">
        <Card title="Transfers">
          <p className="text-2xl font-semibold">{overviewQuery.data?.transferTotal ?? '-'}</p>
        </Card>
        <Card title="Payments">
          <p className="text-2xl font-semibold">{overviewQuery.data?.paymentTotal ?? '-'}</p>
        </Card>
        <Card title="Webhook pending">
          <p className="text-2xl font-semibold">{overviewQuery.data?.webhookPending ?? '-'}</p>
        </Card>
      </section>

      <Card title="Transaction investigation">
        <div className="mb-3 flex gap-2">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            className="h-10 w-full rounded-lg border px-3"
            placeholder="Search by transaction or account id"
          />
          <Button variant="secondary" onClick={() => void searchQuery.refetch()}>
            Search
          </Button>
        </div>

        <div className="space-y-2 text-sm">
          {searchQuery.data?.map((item) => (
            <article key={String(item.id)} className="rounded-lg border border-border p-3">
              <p>
                {String(item.type)} - {String(item.id)}
              </p>
              <p>Status: {String(item.status)}</p>
              <p>Amount: {String(item.amount)} USDC</p>
            </article>
          ))}
        </div>
      </Card>
    </main>
  );
}
