import { describe, expect, it } from 'vitest';
import { PaymentService } from '../../src/modules/payment/service/payment.service.js';
import { IdempotencyService } from '../../src/infra/idempotency/idempotency.service.js';
import { PaymentRepository } from '../../src/modules/payment/repository/payment.repository.js';
import { WalletRepository } from '../../src/modules/wallet/wallet.repository.js';
import { InMemoryDatabaseService } from '../../src/infra/persistence/in-memory-database.service.js';
import { OutboxRepository } from '../../src/infra/outbox/outbox.repository.js';

describe('PaymentService', () => {
  it('creates and confirms payment intent', async () => {
    const db = new InMemoryDatabaseService();
    const service = new PaymentService(
      new IdempotencyService(),
      new PaymentRepository(db),
      new WalletRepository(db),
      db,
      new OutboxRepository(),
    );

    const created = await service.createIntent(
      {
        merchantAccountId: 'acct_merchant_001',
        amount: '10.000000',
        expiresAt: new Date(Date.now() + 60_000).toISOString(),
      },
      'idem-payment-create-1',
    );

    expect(created.status).toBe('active');

    const confirmed = await service.confirmIntent(
      created.id,
      { payerAccountId: 'acct_user_001' },
      'idem-payment-confirm-1',
    );

    expect(confirmed.status).toBe('confirmed');
  });
});
