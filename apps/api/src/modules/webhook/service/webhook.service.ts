import { createHmac, randomUUID } from 'node:crypto';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { loadEnv } from '../../../config/env.js';
import { InMemoryQueueService } from '../../../infra/queue/queue.service.js';
import { WebhookRepository } from '../repository/webhook.repository.js';
import { InMemoryDatabaseService } from '../../../infra/persistence/in-memory-database.service.js';
import { LoggerService } from '../../../infra/observability/logger.service.js';

interface DeliveryJob {
  deliveryId: string;
}

@Injectable()
export class WebhookService implements OnModuleInit {
  private readonly env = loadEnv();
  private readonly maxAttempts = 5;
  private readonly baseBackoffMs = 500;

  public constructor(
    @Inject(InMemoryQueueService) private readonly queue: InMemoryQueueService,
    @Inject(WebhookRepository) private readonly webhookRepository: WebhookRepository,
    @Inject(InMemoryDatabaseService) private readonly db: InMemoryDatabaseService,
    @Inject(LoggerService) private readonly logger: LoggerService,
  ) {}

  public onModuleInit(): void {
    this.queue.registerHandler<DeliveryJob>('webhook.delivery', async (job) => {
      await this.tryDeliver(job.deliveryId);
    });
  }

  public async configureEndpoint(input: {
    merchantId: string;
    url: string;
  }): Promise<{ id: string; url: string; secret: string }> {
    const generatedSecret = `whsec_${randomUUID().replace(/-/g, '')}`;
    const { endpoint, revealedSecret } = await this.webhookRepository.createEndpoint({
      merchantId: input.merchantId,
      url: input.url,
      secret: generatedSecret,
    });

    await this.audit('webhook.endpoint.created', 'webhook_endpoint', endpoint.id, {
      merchantId: input.merchantId,
      url: input.url,
    });

    return {
      id: endpoint.id,
      url: endpoint.url,
      secret: revealedSecret,
    };
  }

  public async publishEvent(input: {
    eventType: string;
    objectId: string;
    payload: Record<string, unknown>;
  }): Promise<void> {
    const endpoints = await this.webhookRepository.listEndpointsByAll();

    for (const endpoint of endpoints) {
      const timestamp = new Date().toISOString();
      const envelope = {
        eventId: this.db.createId('evt'),
        eventType: input.eventType,
        objectId: input.objectId,
        timestamp,
        payload: input.payload,
      };

      const serialized = JSON.stringify(envelope);
      const signature = createHmac('sha256', this.env.webhookSigningSecret)
        .update(serialized)
        .digest('hex');

      const deliveryId = this.db.createId('wh_del');
      await this.webhookRepository.createDelivery({
        id: deliveryId,
        endpointId: endpoint.id,
        endpointUrl: endpoint.url,
        eventId: envelope.eventId,
        eventType: input.eventType,
        objectId: input.objectId,
        payload: envelope,
        signature,
        status: 'scheduled',
        attemptCount: 0,
        createdAt: timestamp,
        updatedAt: timestamp,
      });

      await this.queue.enqueue('webhook.delivery', { deliveryId });
    }
  }

  public async listDeliveryLogs(): Promise<unknown[]> {
    return this.webhookRepository.listDeliveries();
  }

  public async replayEvent(eventId: string): Promise<unknown> {
    return this.webhookRepository.findByEventId(eventId);
  }

  private async tryDeliver(deliveryId: string): Promise<void> {
    const record = await this.webhookRepository.findDelivery(deliveryId);
    if (!record) {
      return;
    }

    const now = new Date().toISOString();

    try {
      const response = await fetch(record.endpointUrl, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-flashusd-signature': record.signature,
          'x-flashusd-event-id': record.eventId,
        },
        body: JSON.stringify(record.payload),
      });

      record.attemptCount += 1;
      record.lastResponseCode = response.status;

      if (response.ok) {
        record.status = 'delivered';
        record.updatedAt = now;
        await this.webhookRepository.updateDelivery(record);
        this.logger.info('Webhook delivered', {
          deliveryId: record.id,
          endpointUrl: record.endpointUrl,
          attempts: record.attemptCount,
        });
        return;
      }

      throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      record.attemptCount += 1;
      record.lastError = error instanceof Error ? error.message : 'Unknown delivery error';
      record.updatedAt = now;

      if (record.attemptCount >= this.maxAttempts) {
        record.status = 'dead_lettered';
        delete record.nextAttemptAt;
      } else {
        record.status = 'retrying';
        const jitterMs = Math.floor(Math.random() * 120);
        const backoffMs = this.baseBackoffMs * 2 ** record.attemptCount + jitterMs;
        record.nextAttemptAt = new Date(Date.now() + backoffMs).toISOString();
        setTimeout(() => {
          void this.queue.enqueue('webhook.delivery', { deliveryId: record.id });
        }, backoffMs);
      }

      await this.webhookRepository.updateDelivery(record);
      this.logger.error('Webhook delivery attempt failed', {
        deliveryId: record.id,
        endpointUrl: record.endpointUrl,
        attemptCount: record.attemptCount,
        status: record.status,
      });
    }
  }

  private async audit(
    action: string,
    objectType: string,
    objectId: string,
    metadata: Record<string, unknown>,
  ): Promise<void> {
    this.db.auditLogs.set(this.db.createId('audit'), {
      id: this.db.createId('audit'),
      actorId: 'system',
      action,
      objectType,
      objectId,
      metadata,
      createdAt: new Date().toISOString(),
    });
  }
}
