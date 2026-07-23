import { Inject, Injectable } from '@nestjs/common';
import { AdminRepository } from '../repository/admin.repository.js';

@Injectable()
export class AdminService {
  public constructor(@Inject(AdminRepository) private readonly repository: AdminRepository) {}

  public async searchTransactions(query: { q?: string; status?: string }): Promise<unknown> {
    return this.repository.searchTransactions(query);
  }

  public async createApiKey(ownerAccountId: string): Promise<unknown> {
    return this.repository.createApiKey(ownerAccountId);
  }

  public async getOverview(): Promise<unknown> {
    return this.repository.getOverview();
  }
}
