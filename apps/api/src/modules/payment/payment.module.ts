import { Module } from '@nestjs/common';
import { PaymentController } from './controller/payment.controller.js';
import { PaymentService } from './service/payment.service.js';
import { PaymentRepository } from './repository/payment.repository.js';
import { InfraModule } from '../../infra/infra.module.js';
import { WalletModule } from '../wallet/wallet.module.js';

@Module({
  imports: [InfraModule, WalletModule],
  controllers: [PaymentController],
  providers: [PaymentService, PaymentRepository],
  exports: [PaymentService, PaymentRepository],
})
export class PaymentModule {}
