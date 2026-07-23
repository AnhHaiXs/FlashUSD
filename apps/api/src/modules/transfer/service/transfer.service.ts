import { Inject, Injectable } from '@nestjs/common';
import { z } from 'zod';
import type { TransferDto, TransferPreviewResponse } from '@flashusd/shared';
import { ValidationError, ConflictError } from '../../../common/errors/app-error.js';
import { IdempotencyService } from '../../../infra/idempotency/idempotency.service.js';
import { TransferRepository } from '../repository/transfer.repository.js';
import { WalletRepository } from '../../wallet/wallet.repository.js';
import { InMemoryDatabaseService } from '../../../infra/persistence/in-memory-database.service.js';
import { assertTransferTransition } from '../domain/transfer-state.js';
import { OutboxRepository } from '../../../infra/outbox/outbox.repository.js';
import { calculateFeeMicros, microsToUsdc, parseUsdcToMicros } from '../../../common/utils/money.js';

const previewSchema = z.object({
  recipient: z.string().min(5),
  amount: z.string().regex(/^\d+(\.\d{1,6})?$/),
  note: z.string().max(120).optional(),
});

const createSchema = previewSchema.extend({
  senderAccountId: z.string().min(5),
});

@Injectable()
export class TransferService {
  public constructor(
    @Inject(IdempotencyService) private readonly idempotency: IdempotencyService,
    @Inject(TransferRepository) private readonly transferRepository: TransferRepository,
    @Inject(WalletRepository) private readonly walletRepository: WalletRepository,
    @Inject(InMemoryDatabaseService) private readonly db: InMemoryDatabaseService,
    @Inject(OutboxRepository) private readonly outboxRepository: OutboxRepository,
  ) {}

  public async preview(input: unknown): Promise<TransferPreviewResponse> {
    const parsed = previewSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError('Invalid transfer preview payload');
    }

    const grossAmountMicros = parseUsdcToMicros(parsed.data.amount);
    if (grossAmountMicros <= 0n) {
      throw new ValidationError('Amount must be greater than zero');
    }

    const estimatedFeeMicros = calculateFeeMicros(grossAmountMicros);
    const netAmountMicros = grossAmountMicros - estimatedFeeMicros;

    return {
      recipient: parsed.data.recipient,
      grossAmount: microsToUsdc(grossAmountMicros),
      estimatedFee: microsToUsdc(estimatedFeeMicros),
      netAmount: microsToUsdc(netAmountMicros),
      currency: 'USDC',
    };
  }

  public async create(input: unknown, idempotencyKey: string): Promise<TransferDto> {
    const parsed = createSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError('Invalid transfer payload');
    }

    return this.idempotency.withIdempotency({
      scope: `transfer:${parsed.data.senderAccountId}`,
      key: idempotencyKey,
      payload: parsed.data,
      execute: async () => {
        const preview = await this.preview(parsed.data);
        const senderWallet = await this.walletRepository.findByAccountId(parsed.data.senderAccountId);

        if (parseUsdcToMicros(senderWallet.balanceUsdc) < parseUsdcToMicros(preview.grossAmount)) {
          throw new ConflictError('INSUFFICIENT_BALANCE', 'Insufficient balance for transfer');
        }

        const now = new Date().toISOString();
        const transferId = this.db.createId('trf');

        const record = await this.transferRepository.create({
          id: transferId,
          senderAccountId: parsed.data.senderAccountId,
          recipient: parsed.data.recipient,
          amountUsdc: preview.grossAmount,
          feeUsdc: preview.estimatedFee,
          netUsdc: preview.netAmount,
          ...(parsed.data.note ? { note: parsed.data.note } : {}),
          status: 'created',
          stateTimeline: {
            createdAt: now,
          },
          createdAt: now,
          updatedAt: now,
        });

        await this.walletRepository.decrementBalance(parsed.data.senderAccountId, preview.grossAmount);
        await this.moveState(record.id, 'submitted');
        await this.moveState(record.id, 'confirmed');

        const finalized = await this.transferRepository.findById(record.id);
        await this.walletRepository.incrementBalanceByAddress(finalized.recipient, finalized.netUsdc);

        await this.outboxRepository.append({
          id: this.db.createId('evt'),
          aggregateType: 'transfer',
          aggregateId: finalized.id,
          eventType: `transfer.${finalized.status}`,
          payload: {
            transferId: finalized.id,
            status: finalized.status,
            amount: finalized.amountUsdc,
            senderAccountId: finalized.senderAccountId,
          },
          status: 'pending',
          createdAt: new Date(),
        });

        return {
          resourceId: finalized.id,
          response: this.toDto(finalized),
        };
      },
    });
  }

  public async getById(id: string): Promise<TransferDto> {
    const transfer = await this.transferRepository.findById(id);
    return this.toDto(transfer);
  }

  public async listHistory(): Promise<TransferDto[]> {
    const transfers = await this.transferRepository.listAll();
    return transfers.map((entry) => this.toDto(entry));
  }

  private async moveState(id: string, next: 'created' | 'submitted' | 'confirmed' | 'failed'): Promise<void> {
    const transfer = await this.transferRepository.findById(id);
    assertTransferTransition(transfer.status, next);

    transfer.status = next;
    transfer.updatedAt = new Date().toISOString();
    transfer.stateTimeline[`${next}At`] = transfer.updatedAt;
    await this.transferRepository.update(transfer);
  }

  private toDto(record: {
    id: string;
    senderAccountId: string;
    recipient: string;
    amountUsdc: string;
    feeUsdc: string;
    netUsdc: string;
    note?: string;
    status: 'created' | 'submitted' | 'confirmed' | 'failed';
    createdAt: string;
    updatedAt: string;
  }): TransferDto {
    return {
      id: record.id,
      senderAccountId: record.senderAccountId,
      recipient: record.recipient,
      amount: record.amountUsdc,
      feeAmount: record.feeUsdc,
      netAmount: record.netUsdc,
      currency: 'USDC',
      ...(record.note ? { note: record.note } : {}),
      status: record.status,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
