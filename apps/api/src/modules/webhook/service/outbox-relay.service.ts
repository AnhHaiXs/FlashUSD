import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { OutboxRepository } from '../../../infra/outbox/outbox.repository.js';
import { WebhookService } from './webhook.service.js';
import { LoggerService } from '../../../infra/observability/logger.service.js';

@Injectable()
export class OutboxRelayService implements OnModuleInit {
  private timer?: NodeJS.Timeout;

  public constructor(
    @Inject(OutboxRepository) private readonly outboxRepository: OutboxRepository,
    @Inject(WebhookService) private readonly webhookService: WebhookService,
    @Inject(LoggerService) private readonly logger: LoggerService,
  ) {}

  public onModuleInit(): void {
    this.timer = setInterval(() => {
      void this.relayPendingEvents();
    }, 500);
  }

  public async relayPendingEvents(): Promise<void> {
    const events = await this.outboxRepository.listPending();

    for (const event of events) {
      await this.webhookService.publishEvent({
        eventType: event.eventType,
        objectId: event.aggregateId,
        payload: event.payload,
      });

      await this.outboxRepository.markPublished(event.id);
      this.logger.info('Outbox event published', {
        eventId: event.id,
        eventType: event.eventType,
        aggregateType: event.aggregateType,
      });
    }
  }
}
