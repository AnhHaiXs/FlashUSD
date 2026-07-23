import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import {
  InMemoryDatabaseService,
  type WebhookDeliveryRecord,
  type WebhookEndpointRecord,
} from '../../../infra/persistence/in-memory-database.service.js';

@Injectable()
export class WebhookRepository {
  public constructor(@Inject(InMemoryDatabaseService) private readonly db: InMemoryDatabaseService) {}

  public async createEndpoint(input: {
    merchantId: string;
    url: string;
    secret: string;
  }): Promise<{ endpoint: WebhookEndpointRecord; revealedSecret: string }> {
    const id = this.db.createId('wh_ep');
    const now = new Date().toISOString();
    const endpoint: WebhookEndpointRecord = {
      id,
      merchantId: input.merchantId,
      url: input.url,
      secretHash: createHash('sha256').update(input.secret).digest('hex'),
      createdAt: now,
    };

    this.db.webhookEndpoints.set(id, endpoint);
    return { endpoint, revealedSecret: input.secret };
  }

  public async listEndpointsByMerchant(merchantId: string): Promise<WebhookEndpointRecord[]> {
    return Array.from(this.db.webhookEndpoints.values()).filter((entry) => entry.merchantId === merchantId);
  }

  public async listEndpointsByAll(): Promise<WebhookEndpointRecord[]> {
    return Array.from(this.db.webhookEndpoints.values());
  }

  public async createDelivery(record: WebhookDeliveryRecord): Promise<void> {
    this.db.webhookDeliveries.set(record.id, record);
  }

  public async updateDelivery(record: WebhookDeliveryRecord): Promise<void> {
    this.db.webhookDeliveries.set(record.id, record);
  }

  public async findDelivery(id: string): Promise<WebhookDeliveryRecord | undefined> {
    return this.db.webhookDeliveries.get(id);
  }

  public async listDeliveries(): Promise<WebhookDeliveryRecord[]> {
    return Array.from(this.db.webhookDeliveries.values()).sort(
      (a, b) => b.createdAt.localeCompare(a.createdAt),
    );
  }

  public async findByEventId(eventId: string): Promise<WebhookDeliveryRecord[]> {
    return Array.from(this.db.webhookDeliveries.values()).filter((entry) => entry.eventId === eventId);
  }
}
