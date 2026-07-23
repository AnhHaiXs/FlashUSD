import { Module } from '@nestjs/common';
import { WalletRepository } from './wallet.repository.js';
import { WalletController } from './wallet.controller.js';
import { InfraModule } from '../../infra/infra.module.js';

@Module({
  imports: [InfraModule],
  controllers: [WalletController],
  providers: [WalletRepository],
  exports: [WalletRepository],
})
export class WalletModule {}
