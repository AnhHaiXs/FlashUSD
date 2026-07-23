import { describe, expect, it } from 'vitest';
import { TransferService } from '../../src/modules/transfer/service/transfer.service.js';
import { IdempotencyService } from '../../src/infra/idempotency/idempotency.service.js';
import { TransferRepository } from '../../src/modules/transfer/repository/transfer.repository.js';
import { WalletRepository } from '../../src/modules/wallet/wallet.repository.js';
import { InMemoryDatabaseService } from '../../src/infra/persistence/in-memory-database.service.js';
import { OutboxRepository } from '../../src/infra/outbox/outbox.repository.js';

describe('TransferService', () => {
  it('returns deterministic preview with fee and net amount', async () => {
    const db = new InMemoryDatabaseService();
    const service = new TransferService(
      new IdempotencyService(),
      new TransferRepository(db),
      new WalletRepository(db),
      db,
      new OutboxRepository(),
    );

    const preview = await service.preview({
      recipient: 'arc_friend_wallet_09',
      amount: '100.000000',
      note: 'demo',
    });

    expect(preview.grossAmount).toBe('100.000000');
    expect(preview.estimatedFee).toBe('1.000000');
    expect(preview.netAmount).toBe('99.000000');
  });
});
