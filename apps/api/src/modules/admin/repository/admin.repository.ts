import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { InMemoryDatabaseService } from '../../../infra/persistence/in-memory-database.service.js';

@Injectable()
export class AdminRepository {
  public constructor(@Inject(InMemoryDatabaseService) private readonly db: InMemoryDatabaseService) {}

  public async searchTransactions(input: {
    q?: string;
    status?: string;
  }): Promise<Array<Record<string, unknown>>> {
    const transfers = Array.from(this.db.transfers.values()).map((transfer) => ({
      type: 'transfer',
      id: transfer.id,
      status: transfer.status,
      amount: transfer.amountUsdc,
      accountId: transfer.senderAccountId,
      createdAt: transfer.createdAt,
    }));

    const payments = Array.from(this.db.payments.values()).map((payment) => ({
      type: 'payment',
      id: payment.id,
      status: payment.status,
      amount: payment.amountUsdc,
      accountId: payment.merchantAccountId,
      createdAt: payment.createdAt,
    }));

    return [...transfers, ...payments]
      .filter((entry) => {
        if (input.status && entry.status !== input.status) {
          return false;
        }

        if (input.q && !String(entry.id).includes(input.q) && !String(entry.accountId).includes(input.q)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }

  public async createApiKey(ownerAccountId: string): Promise<{ keyId: string; revealedKey: string; keyPrefix: string }> {
    const keyId = this.db.createId('key');
    const raw = `fusd_${this.db.createId('live')}`;
    const keyPrefix = raw.slice(0, 12);

    this.db.apiKeys.set(keyId, {
      id: keyId,
      ownerAccountId,
      keyHash: createHash('sha256').update(raw).digest('hex'),
      keyPrefix,
      createdAt: new Date().toISOString(),
    });

    return { keyId, revealedKey: raw, keyPrefix };
  }

  public async getOverview(): Promise<Record<string, number>> {
    const transferTotal = this.db.transfers.size;
    const paymentTotal = this.db.payments.size;
    const webhookPending = Array.from(this.db.webhookDeliveries.values()).filter(
      (entry) => entry.status === 'scheduled' || entry.status === 'retrying',
    ).length;

    return {
      transferTotal,
      paymentTotal,
      webhookPending,
    };
  }
}
