import { Body, Controller, Get, Headers, Inject, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { z } from 'zod';
import { AuthGuard } from '../../../common/guards/auth.guard.js';
import { PermissionError, ValidationError } from '../../../common/errors/app-error.js';
import { getRequestContext } from '../../../common/http/request-context.js';
import { WebhookService } from '../service/webhook.service.js';

const endpointSchema = z.object({
  merchantId: z.string().min(5),
  url: z.string().url(),
});

@Controller('/v1/webhooks')
@UseGuards(AuthGuard)
export class WebhookController {
  public constructor(@Inject(WebhookService) private readonly webhookService: WebhookService) {}

  @Post('/endpoints')
  public async createEndpoint(
    @Body() body: unknown,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Req() request: FastifyRequest,
  ): Promise<unknown> {
    const ctx = getRequestContext(request);
    if (ctx.role !== 'merchant') {
      throw new PermissionError('Only merchant can configure webhooks');
    }

    if (!idempotencyKey) {
      throw new ValidationError('Idempotency-Key header is required');
    }

    const parsed = endpointSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid webhook endpoint payload');
    }

    return this.webhookService.configureEndpoint(parsed.data);
  }

  @Get('/deliveries')
  public async listDeliveries(@Req() request: FastifyRequest): Promise<unknown> {
    const ctx = getRequestContext(request);
    if (ctx.role !== 'admin' && ctx.role !== 'merchant') {
      throw new PermissionError();
    }

    return this.webhookService.listDeliveryLogs();
  }

  @Get('/events/:eventId')
  public async replayEvent(@Param('eventId') eventId: string, @Req() request: FastifyRequest): Promise<unknown> {
    const ctx = getRequestContext(request);
    if (ctx.role !== 'admin' && ctx.role !== 'merchant') {
      throw new PermissionError();
    }

    return this.webhookService.replayEvent(eventId);
  }
}
