'use client';

import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Card } from '../../components/ui/card';
import { apiRequest } from '../../lib/api';

type TransferItem = {
  id: string;
  recipient: string;
  amount: string;
  feeAmount: string;
  status: string;
  createdAt: string;
};

export default function HistoryPage(): ReactNode {
  const query = useQuery({
    queryKey: ['transfers-history'],
    queryFn: () => apiRequest<TransferItem[]>({ path: '/v1/transfers', role: 'user' }),
  });

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-8 md:px-8">
      <h1 className="font-[var(--font-heading)] text-2xl font-semibold">Transaction history</h1>
      <Card>
        {query.isLoading ? <p>Loading transactions...</p> : null}
        {query.data?.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b text-left text-textMuted">
                  <th className="py-2">ID</th>
                  <th className="py-2">Recipient</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Fee</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {query.data.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="py-2 pr-4 text-xs text-textMuted">{item.id}</td>
                    <td className="py-2 pr-4">{item.recipient}</td>
                    <td className="py-2 pr-4">{item.amount} USDC</td>
                    <td className="py-2 pr-4">{item.feeAmount} USDC</td>
                    <td className="py-2 pr-4 font-medium">{item.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {!query.isLoading && !query.data?.length ? <p>No transactions yet.</p> : null}
      </Card>
    </main>
  );
}
