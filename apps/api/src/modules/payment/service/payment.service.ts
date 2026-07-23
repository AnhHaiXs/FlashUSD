import { Inject, Injectable } from '@nestjs/common';
import { z } from 'zod';
import type {
  ConfirmPaymentIntentRequest,
  CreatePaymentIntentRequest,
  PaymentIntentDto,
} from '@flashusd/shared';
import { ConflictError, ValidationError } from '../../../common/errors/app-error.js';
import { IdempotencyService } from '../../../infra/idempotency/idempotency.service.js';
import { PaymentRepository } from '../repository/payment.repository.js';
import { InMemoryDatabaseService } from '../../../infra/persistence/in-memory-database.service.js';
import { assertPaymentNotTerminal, assertPaymentTransition } from '../domain/payment-state.js';
import { WalletRepository } from '../../wallet/wallet.repository.js';
import { OutboxRepository } from '../../../infra/outbox/outbox.repository.js';
import { microsToUsdc, parseUsdcToMicros } from '../../../common/utils/money.js';

const createSchema = z.object({
  merchantAccountId: z.string().min(5),
  amount: z.string().regex(/^\d+(\.\d{1,6})?$/),
  expiresAt: z.string().datetime(),
  metadata: z.record(z.string()).optional(),
});

const confirmSchema = z.object({
  payerAccountId: z.string().min(5),
});

@Injectable()
export class PaymentService {
  public constructor(
    @Inject(IdempotencyService) private readonly idempotency: IdempotencyService,
    @Inject(PaymentRepository) private readonly paymentRepository: PaymentRepository,
    @Inject(WalletRepository) private readonly walletRepository: WalletRepository,
    @Inject(InMemoryDatabaseService) private readonly db: InMemoryDatabaseService,
    @Inject(OutboxRepository) private readonly outboxRepository: OutboxRepository,
  ) {}

  public async createIntent(
    input: CreatePaymentIntentRequest,
    idempotencyKey: string,
  ): Promise<PaymentIntentDto> {
    const parsed = createSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError('Invalid payment intent payload');
    }

    if (parseUsdcToMicros(parsed.data.amount) <= 0n) {
      throw new ValidationError('Amount must be greater than zero');
    }

    if (new Date(parsed.data.expiresAt).getTime() <= Date.now()) {
      throw new ValidationError('expiresAt must be in the future');
    }

    return this.idempotency.withIdempotency({
      scope: `payment-intent:${parsed.data.merchantAccountId}`,
      key: idempotencyKey,
      payload: parsed.data,
      execute: async () => {
        const now = new Date().toISOString();
        const id = this.db.createId('pay');

        const record = await this.paymentRepository.create({
          id,
          merchantAccountId: parsed.data.merchantAccountId,
          amountUsdc: microsToUsdc(parseUsdcToMicros(parsed.data.amount)),
          status: 'created',
          expiresAt: parsed.data.expiresAt,
          checkoutToken: this.db.createId('checkout'),
          ...(parsed.data.metadata ? { metadata: parsed.data.metadata } : {}),
          stateTimeline: { createdAt: now },
          createdAt: now,
          updatedAt: now,
        });

        await this.moveState(record.id, 'active');
        const active = await this.paymentRepository.findById(record.id);

        await this.outboxRepository.append({
          id: this.db.createId('evt'),
          aggregateType: 'payment',
          aggregateId: active.id,
          eventType: 'payment.created',
          payload: {
            paymentId: active.id,
            amount: active.amountUsdc,
            status: active.status,
            merchantAccountId: active.merchantAccountId,
          },
          status: 'pending',
          createdAt: new Date(),
        });

        return {
          resourceId: active.id,
          response: this.toDto(active),
        };
      },
    });
  }

  public async confirmIntent(
    id: string,
    input: ConfirmPaymentIntentRequest,
    idempotencyKey: string,
  ): Promise<PaymentIntentDto> {
    const parsed = confirmSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError('Invalid payment confirm payload');
    }

    return this.idempotency.withIdempotency({
      scope: `payment-confirm:${id}`,
      key: idempotencyKey,
      payload: parsed.data,
      execute: async () => {
        const payment = await this.paymentRepository.findById(id);
        if (new Date(payment.expiresAt).getTime() <= Date.now()) {
          await this.moveState(id, 'expired');
          throw new ConflictError('PAYMENT_EXPIRED', 'Payment intent has expired');
        }

        assertPaymentNotTerminal(payment.status);
        await this.moveState(id, 'processing');

        const payerWallet = await this.walletRepository.findByAccountId(parsed.data.payerAccountId);
        if (parseUsdcToMicros(payerWallet.balanceUsdc) < parseUsdcToMicros(payment.amountUsdc)) {
          await this.moveState(id, 'failed');
          await this.emitTerminalEvent(id, 'payment.failed');
          throw new ConflictError('INSUFFICIENT_BALANCE', 'Payer balance is insufficient');
        }

        await this.walletRepository.decrementBalance(parsed.data.payerAccountId, payment.amountUsdc);
        const merchantWallet = await this.walletRepository.findByAccountId(payment.merchantAccountId);
        await this.walletRepository.incrementBalanceByAddress(merchantWallet.address, payment.amountUsdc);

        const updated = await this.paymentRepository.findById(id);
        updated.payerAccountId = parsed.data.payerAccountId;
        await this.paymentRepository.update(updated);

        await this.moveState(id, 'confirmed');
        await this.emitTerminalEvent(id, 'payment.confirmed');

        const finalRecord = await this.paymentRepository.findById(id);
        return {
          resourceId: finalRecord.id,
          response: this.toDto(finalRecord),
        };
      },
    });
  }

  public async getIntent(id: string): Promise<PaymentIntentDto> {
    const payment = await this.paymentRepository.findById(id);
    return this.toDto(payment);
  }

  public async listIntents(): Promise<PaymentIntentDto[]> {
    const payments = await this.paymentRepository.listAll();
    return payments.map((entry) => this.toDto(entry));
  }

  private async moveState(
    paymentId: string,
    next: 'created' | 'active' | 'processing' | 'confirmed' | 'failed' | 'expired',
  ): Promise<void> {
    const payment = await this.paymentRepository.findById(paymentId);
    assertPaymentTransition(payment.status, next);

    payment.status = next;
    payment.updatedAt = new Date().toISOString();
    payment.stateTimeline[`${next}At`] = payment.updatedAt;
    await this.paymentRepository.update(payment);
  }

  private async emitTerminalEvent(paymentId: string, eventType: 'payment.confirmed' | 'payment.failed'): Promise<void> {
    const payment = await this.paymentRepository.findById(paymentId);
    await this.outboxRepository.append({
      id: this.db.createId('evt'),
      aggregateType: 'payment',
      aggregateId: payment.id,
      eventType,
      payload: {
        paymentId: payment.id,
        status: payment.status,
        amount: payment.amountUsdc,
        merchantAccountId: payment.merchantAccountId,
      },
      status: 'pending',
      createdAt: new Date(),
    });
  }

  private toDto(record: {
    id: string;
    merchantAccountId: string;
    amountUsdc: string;
    status: 'created' | 'active' | 'processing' | 'confirmed' | 'failed' | 'expired';
    expiresAt: string;
    checkoutToken: string;
    createdAt: string;
    updatedAt: string;
  }): PaymentIntentDto {
    return {
      id: record.id,
      merchantAccountId: record.merchantAccountId,
      amount: record.amountUsdc,
      currency: 'USDC',
      status: record.status,
      expiresAt: record.expiresAt,
      checkoutUrl: `/merchant/checkout/${record.id}`,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
