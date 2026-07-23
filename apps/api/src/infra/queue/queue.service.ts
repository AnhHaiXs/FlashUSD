import { Injectable } from '@nestjs/common';

export interface QueueJob<T> {
  id: string;
  payload: T;
}

@Injectable()
export class InMemoryQueueService {
  private readonly handlers = new Map<string, (payload: unknown) => Promise<void>>();

  public registerHandler<T>(name: string, handler: (payload: T) => Promise<void>): void {
    this.handlers.set(name, handler as (payload: unknown) => Promise<void>);
  }

  public async enqueue<T>(name: string, payload: T): Promise<void> {
    const handler = this.handlers.get(name);
    if (!handler) {
      return;
    }

    setTimeout(() => {
      void handler(payload);
    }, 0);
  }
}
