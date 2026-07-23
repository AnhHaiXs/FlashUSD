import { Body, Controller, Get, Headers, Inject, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { TransferService } from '../service/transfer.service.js';
import { AuthGuard } from '../../../common/guards/auth.guard.js';
import { ValidationError, PermissionError } from '../../../common/errors/app-error.js';
import { getRequestContext } from '../../../common/http/request-context.js';

@Controller('/v1/transfers')
@UseGuards(AuthGuard)
export class TransferController {
  public constructor(@Inject(TransferService) private readonly transferService: TransferService) {}

  @Post('/preview')
  public async preview(@Body() body: unknown): Promise<unknown> {
    return this.transferService.preview(body);
  }

  @Post()
  public async create(
    @Body() body: unknown,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Req() request: FastifyRequest,
  ): Promise<unknown> {
    const ctx = getRequestContext(request);
    if (ctx.role !== 'user') {
      throw new PermissionError('Only end users can create P2P transfer');
    }

    if (!idempotencyKey) {
      throw new ValidationError('Idempotency-Key header is required');
    }

    return this.transferService.create(body, idempotencyKey);
  }

  @Get(':id')
  public async getById(@Param('id') id: string): Promise<unknown> {
    return this.transferService.getById(id);
  }

  @Get()
  public async list(): Promise<unknown> {
    return this.transferService.listHistory();
  }
}
