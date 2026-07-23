import { Module } from '@nestjs/common';
import { RefundController } from './refund.controller.js';

@Module({
	controllers: [RefundController],
})
export class RefundModule {}
