import Link from 'next/link';
import type { ReactNode } from 'react';
import { Card } from '../components/ui/card';

export default function HomePage(): ReactNode {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-8 md:px-8">
      <header>
        <h1 className="font-[var(--font-heading)] text-3xl font-semibold">FlashUSD Control Center</h1>
        <p className="mt-2 text-textSecondary">MVP surfaces for End-user, Merchant, and Admin operations.</p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <Card title="End User">
          <div className="flex flex-col gap-2 text-sm">
            <Link href="/send" className="text-brand-600 underline-offset-2 hover:underline">
              Send USDC
            </Link>
            <Link href="/history" className="text-brand-600 underline-offset-2 hover:underline">
              Transaction history
            </Link>
          </div>
        </Card>

        <Card title="Merchant">
          <div className="flex flex-col gap-2 text-sm">
            <Link href="/merchant" className="text-brand-600 underline-offset-2 hover:underline">
              Payment links and checkout
            </Link>
          </div>
        </Card>

        <Card title="Admin">
          <div className="flex flex-col gap-2 text-sm">
            <Link href="/admin" className="text-brand-600 underline-offset-2 hover:underline">
              Operations overview
            </Link>
          </div>
        </Card>
      </section>
    </main>
  );
}
