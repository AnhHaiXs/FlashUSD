import { createHash } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConflictError } from '../../common/errors/app-error.js';

interface StoredIdempotency {
  requestHash: string;
  response: unknown;
  resourceId: string;
}

@Injectable()
export class IdempotencyService {
  private readonly store = new Map<string, StoredIdempotency>();

  public async withIdempotency<T>(input: {
    scope: string;
    key: string;
    payload: unknown;
    execute: () => Promise<{ resourceId: string; response: T }>;
  }): Promise<T> {
    const mapKey = `${input.scope}:${input.key}`;
    const requestHash = this.hashPayload(input.payload);
    const existing = this.store.get(mapKey);

    if (existing) {
      if (existing.requestHash !== requestHash) {
        throw new ConflictError(
          'IDEMPOTENCY_PAYLOAD_MISMATCH',
          'Idempotency key was already used with a different payload',
        );
      }

      return existing.response as T;
    }

    const result = await input.execute();
    this.store.set(mapKey, {
      requestHash,
      response: result.response,
      resourceId: result.resourceId,
    });

    return result.response;
  }

  private hashPayload(payload: unknown): string {
    return createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  }
}
