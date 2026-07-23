import { Module } from '@nestjs/common';
import { TransferModule } from './modules/transfer/transfer.module.js';
import { PaymentModule } from './modules/payment/payment.module.js';
import { WebhookModule } from './modules/webhook/webhook.module.js';
import { WalletModule } from './modules/wallet/wallet.module.js';
import { AdminModule } from './modules/admin/admin.module.js';
import { RefundModule } from './modules/refund/refund.module.js';
import { PayoutModule } from './modules/payout/payout.module.js';
import { InfraModule } from './infra/infra.module.js';

@Module({
  imports: [InfraModule, TransferModule, PaymentModule, WebhookModule, WalletModule, AdminModule, RefundModule, PayoutModule],
})
export class AppModule {}
