import { Injectable } from '@nestjs/common';

export interface OutboxEvent {
  id: string;
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payload: Record<string, unknown>;
  status: 'pending' | 'published';
  createdAt: Date;
  publishedAt?: Date;
}

@Injectable()
export class OutboxRepository {
  private readonly events: OutboxEvent[] = [];

  public async append(event: OutboxEvent): Promise<void> {
    this.events.push(event);
  }

  public async listPending(limit = 50): Promise<OutboxEvent[]> {
    return this.events.filter((event) => event.status === 'pending').slice(0, limit);
  }

  public async markPublished(eventId: string): Promise<void> {
    const event = this.events.find((entry) => entry.id === eventId);
    if (!event) {
      return;
    }

    event.status = 'published';
    event.publishedAt = new Date();
  }
}
