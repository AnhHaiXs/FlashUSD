import { Module } from '@nestjs/common';
import { TransferController } from './controller/transfer.controller.js';
import { TransferService } from './service/transfer.service.js';
import { TransferRepository } from './repository/transfer.repository.js';
import { InfraModule } from '../../infra/infra.module.js';
import { WalletModule } from '../wallet/wallet.module.js';

@Module({
  imports: [InfraModule, WalletModule],
  controllers: [TransferController],
  providers: [TransferService, TransferRepository],
  exports: [TransferService, TransferRepository],
})
export class TransferModule {}
