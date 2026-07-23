import { Controller, Get, Headers, Inject, Post, Query, Req, UseGuards } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { AuthGuard } from '../../../common/guards/auth.guard.js';
import { PermissionError, ValidationError } from '../../../common/errors/app-error.js';
import { getRequestContext } from '../../../common/http/request-context.js';
import { AdminService } from '../service/admin.service.js';

@Controller('/v1/admin')
@UseGuards(AuthGuard)
export class AdminController {
  public constructor(@Inject(AdminService) private readonly adminService: AdminService) {}

  @Get('/transactions/search')
  public async searchTransactions(
    @Req() request: FastifyRequest,
    @Query('q') q?: string,
    @Query('status') status?: string,
  ): Promise<unknown> {
    const ctx = getRequestContext(request);
    if (ctx.role !== 'admin') {
      throw new PermissionError();
    }

    return this.adminService.searchTransactions({
      ...(q ? { q } : {}),
      ...(status ? { status } : {}),
    });
  }

  @Get('/overview')
  public async overview(@Req() request: FastifyRequest): Promise<unknown> {
    const ctx = getRequestContext(request);
    if (ctx.role !== 'admin') {
      throw new PermissionError();
    }

    return this.adminService.getOverview();
  }

  @Post('/api-keys')
  public async createApiKey(
    @Req() request: FastifyRequest,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
  ): Promise<unknown> {
    const ctx = getRequestContext(request);
    if (ctx.role !== 'admin') {
      throw new PermissionError();
    }

    if (!idempotencyKey) {
      throw new ValidationError('Idempotency-Key header is required');
    }

    return this.adminService.createApiKey('acct_merchant_001');
  }
}
