import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  public async onModuleInit(): Promise<void> {
    if (process.env.FLASHUSD_USE_IN_MEMORY === 'true') {
      return;
    }
    await this.$connect();
  }

  public async onModuleDestroy(): Promise<void> {
    if (process.env.FLASHUSD_USE_IN_MEMORY === 'true') {
      return;
    }
    await this.$disconnect();
  }
}
