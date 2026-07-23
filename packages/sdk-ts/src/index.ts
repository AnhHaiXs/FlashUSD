import { createHmac } from 'node:crypto';
import type {
  ConfirmPaymentIntentRequest,
  CreatePaymentIntentRequest,
  CreateTransferRequest,
  PaymentIntentDto,
  TransferDto,
  TransferPreviewRequest,
  TransferPreviewResponse,
} from '@flashusd/shared';

export interface FlashUsdClientOptions {
  baseUrl: string;
  apiKey: string;
  timeoutMs?: number;
}

export interface RequestOptions {
  idempotencyKey?: string;
}

export class FlashUsdClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly timeoutMs: number;

  public constructor(options: FlashUsdClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, '');
    this.apiKey = options.apiKey;
    this.timeoutMs = options.timeoutMs ?? 10_000;
  }

  public async previewTransfer(input: TransferPreviewRequest): Promise<TransferPreviewResponse> {
    return this.request<TransferPreviewResponse>('/v1/transfers/preview', {
      method: 'POST',
      body: input,
    });
  }

  public async createTransfer(
    input: CreateTransferRequest,
    options: RequestOptions,
  ): Promise<TransferDto> {
    return this.request<TransferDto>('/v1/transfers', {
      method: 'POST',
      body: input,
      ...(options.idempotencyKey ? { idempotencyKey: options.idempotencyKey } : {}),
    });
  }

  public async getTransfer(id: string): Promise<TransferDto> {
    return this.request<TransferDto>(`/v1/transfers/${id}`, {
      method: 'GET',
    });
  }

  public async createPaymentIntent(
    input: CreatePaymentIntentRequest,
    options: RequestOptions,
  ): Promise<PaymentIntentDto> {
    return this.request<PaymentIntentDto>('/v1/payments/intents', {
      method: 'POST',
      body: input,
      ...(options.idempotencyKey ? { idempotencyKey: options.idempotencyKey } : {}),
    });
  }

  public async getPaymentIntent(id: string): Promise<PaymentIntentDto> {
    return this.request<PaymentIntentDto>(`/v1/payments/intents/${id}`, {
      method: 'GET',
    });
  }

  public async confirmPaymentIntent(
    id: string,
    input: ConfirmPaymentIntentRequest,
    options: RequestOptions,
  ): Promise<PaymentIntentDto> {
    return this.request<PaymentIntentDto>(`/v1/payments/intents/${id}/confirm`, {
      method: 'POST',
      body: input,
      ...(options.idempotencyKey ? { idempotencyKey: options.idempotencyKey } : {}),
    });
  }

  private async request<T>(
    path: string,
    options: {
      method: 'GET' | 'POST';
      body?: unknown;
      idempotencyKey?: string;
    },
  ): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method: options.method,
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          ...(options.idempotencyKey ? { 'Idempotency-Key': options.idempotencyKey } : {}),
        },
        body: options.body ? JSON.stringify(options.body) : null,
        signal: controller.signal,
      });

      if (!response.ok) {
        const body = (await response.json()) as { error?: { code?: string; message?: string } };
        throw new Error(body.error?.message ?? `Request failed with status ${response.status}`);
      }

      return (await response.json()) as T;
    } finally {
      clearTimeout(timeout);
    }
  }
}

export function verifyWebhookSignature(input: {
  payload: string;
  signature: string;
  secret: string;
}): boolean {
  const digest = createHmac('sha256', input.secret).update(input.payload).digest('hex');
  return digest === input.signature;
}
