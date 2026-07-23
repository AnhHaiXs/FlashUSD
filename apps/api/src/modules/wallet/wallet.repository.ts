import { Inject, Injectable } from '@nestjs/common';
import { NotFoundError } from '../../common/errors/app-error.js';
import {
  InMemoryDatabaseService,
  type WalletRecord,
} from '../../infra/persistence/in-memory-database.service.js';
import { microsToUsdc, parseUsdcToMicros } from '../../common/utils/money.js';

@Injectable()
export class WalletRepository {
  public constructor(@Inject(InMemoryDatabaseService) private readonly db: InMemoryDatabaseService) {}

  public async findByAccountId(accountId: string): Promise<WalletRecord> {
    const wallet = Array.from(this.db.wallets.values()).find((entry) => entry.accountId === accountId);
    if (!wallet) {
      throw new NotFoundError('Wallet not found');
    }

    return wallet;
  }

  public async decrementBalance(accountId: string, amountUsdc: string): Promise<void> {
    const wallet = await this.findByAccountId(accountId);
    wallet.balanceUsdc = microsToUsdc(parseUsdcToMicros(wallet.balanceUsdc) - parseUsdcToMicros(amountUsdc));
  }

  public async incrementBalanceByAddress(address: string, amountUsdc: string): Promise<void> {
    const wallet = Array.from(this.db.wallets.values()).find((entry) => entry.address === address);
    if (!wallet) {
      return;
    }

    wallet.balanceUsdc = microsToUsdc(parseUsdcToMicros(wallet.balanceUsdc) + parseUsdcToMicros(amountUsdc));
  }
}
