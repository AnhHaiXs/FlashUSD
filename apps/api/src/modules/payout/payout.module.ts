import { Module } from '@nestjs/common';
import { PayoutController } from './payout.controller.js';

@Module({
	controllers: [PayoutController],
})
export class PayoutModule {}
