import { Global, Module } from '@nestjs/common';
import { IdempotencyService } from './idempotency/idempotency.service.js';
import { OutboxRepository } from './outbox/outbox.repository.js';
import { InMemoryQueueService } from './queue/queue.service.js';
import { LoggerService } from './observability/logger.service.js';
import { InMemoryDatabaseService } from './persistence/in-memory-database.service.js';

@Global()
@Module({
  providers: [
    IdempotencyService,
    OutboxRepository,
    InMemoryQueueService,
    LoggerService,
    InMemoryDatabaseService,
  ],
  exports: [
    IdempotencyService,
    OutboxRepository,
    InMemoryQueueService,
    LoggerService,
    InMemoryDatabaseService,
  ],
})
export class InfraModule {}
