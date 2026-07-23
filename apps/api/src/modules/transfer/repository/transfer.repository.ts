import { Inject, Injectable } from '@nestjs/common';
import type { TransferRecord } from '../../../infra/persistence/in-memory-database.service.js';
import { InMemoryDatabaseService } from '../../../infra/persistence/in-memory-database.service.js';
import { NotFoundError } from '../../../common/errors/app-error.js';

@Injectable()
export class TransferRepository {
  public constructor(@Inject(InMemoryDatabaseService) private readonly db: InMemoryDatabaseService) {}

  public async create(record: TransferRecord): Promise<TransferRecord> {
    this.db.transfers.set(record.id, record);
    return record;
  }

  public async findById(id: string): Promise<TransferRecord> {
    const record = this.db.transfers.get(id);
    if (!record) {
      throw new NotFoundError('Transfer not found');
    }

    return record;
  }

  public async update(record: TransferRecord): Promise<void> {
    this.db.transfers.set(record.id, record);
  }

  public async listAll(): Promise<TransferRecord[]> {
    return Array.from(this.db.transfers.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}
