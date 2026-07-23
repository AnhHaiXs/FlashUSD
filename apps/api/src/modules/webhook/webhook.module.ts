import { Module } from '@nestjs/common';
import { WebhookController } from './controller/webhook.controller.js';
import { WebhookService } from './service/webhook.service.js';
import { WebhookRepository } from './repository/webhook.repository.js';
import { OutboxRelayService } from './service/outbox-relay.service.js';
import { InfraModule } from '../../infra/infra.module.js';

@Module({
  imports: [InfraModule],
  controllers: [WebhookController],
  providers: [WebhookService, WebhookRepository, OutboxRelayService],
  exports: [WebhookService],
})
export class WebhookModule {}
