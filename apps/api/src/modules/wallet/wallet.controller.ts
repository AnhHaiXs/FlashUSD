import { Controller, Get, Inject, Req, UseGuards } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { WalletRepository } from './wallet.repository.js';
import { getRequestContext } from '../../common/http/request-context.js';

@Controller('/v1/wallets')
@UseGuards(AuthGuard)
export class WalletController {
  public constructor(@Inject(WalletRepository) private readonly walletRepository: WalletRepository) {}

  @Get('/me')
  public async me(@Req() request: FastifyRequest): Promise<unknown> {
    const ctx = getRequestContext(request);
    if (!ctx.actorId || !ctx.role) {
      return null;
    }

    const accountId =
      ctx.role === 'user' ? 'acct_user_001' : ctx.role === 'merchant' ? 'acct_merchant_001' : 'acct_admin_001';
    return this.walletRepository.findByAccountId(accountId);
  }
}
