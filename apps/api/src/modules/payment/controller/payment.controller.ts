import { Body, Controller, Get, Headers, Inject, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { AuthGuard } from '../../../common/guards/auth.guard.js';
import { PermissionError, ValidationError } from '../../../common/errors/app-error.js';
import { getRequestContext } from '../../../common/http/request-context.js';
import { PaymentService } from '../service/payment.service.js';
import type { ConfirmPaymentIntentRequest, CreatePaymentIntentRequest } from '@flashusd/shared';

@Controller('/v1/payments/intents')
@UseGuards(AuthGuard)
export class PaymentController {
  public constructor(@Inject(PaymentService) private readonly paymentService: PaymentService) {}

  @Post()
  public async createIntent(
    @Body() body: CreatePaymentIntentRequest,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Req() request: FastifyRequest,
  ): Promise<unknown> {
    const ctx = getRequestContext(request);
    if (ctx.role !== 'merchant') {
      throw new PermissionError('Only merchant can create payment intents');
    }

    if (!idempotencyKey) {
      throw new ValidationError('Idempotency-Key header is required');
    }

    return this.paymentService.createIntent(body, idempotencyKey);
  }

  @Get(':id')
  public async getIntent(@Param('id') id: string): Promise<unknown> {
    return this.paymentService.getIntent(id);
  }

  @Get()
  public async listIntents(): Promise<unknown> {
    return this.paymentService.listIntents();
  }

  @Post(':id/confirm')
  public async confirmIntent(
    @Param('id') id: string,
    @Body() body: ConfirmPaymentIntentRequest,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
  ): Promise<unknown> {
    if (!idempotencyKey) {
      throw new ValidationError('Idempotency-Key header is required');
    }

    return this.paymentService.confirmIntent(id, body, idempotencyKey);
  }
}
