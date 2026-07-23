import { Inject, Injectable } from '@nestjs/common';
import { InMemoryDatabaseService, type PaymentRecord } from '../../../infra/persistence/in-memory-database.service.js';
import { NotFoundError } from '../../../common/errors/app-error.js';

@Injectable()
export class PaymentRepository {
  public constructor(@Inject(InMemoryDatabaseService) private readonly db: InMemoryDatabaseService) {}

  public async create(record: PaymentRecord): Promise<PaymentRecord> {
    this.db.payments.set(record.id, record);
    return record;
  }

  public async findById(id: string): Promise<PaymentRecord> {
    const payment = this.db.payments.get(id);
    if (!payment) {
      throw new NotFoundError('Payment intent not found');
    }

    return payment;
  }

  public async findByCheckoutToken(token: string): Promise<PaymentRecord> {
    const payment = Array.from(this.db.payments.values()).find((entry) => entry.checkoutToken === token);
    if (!payment) {
      throw new NotFoundError('Payment intent not found');
    }

    return payment;
  }

  public async update(record: PaymentRecord): Promise<void> {
    this.db.payments.set(record.id, record);
  }

  public async listAll(): Promise<PaymentRecord[]> {
    return Array.from(this.db.payments.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}
