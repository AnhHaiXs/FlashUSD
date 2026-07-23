export type Currency = 'USDC';

export type TransferStatus = 'created' | 'submitted' | 'confirmed' | 'failed';
export type PaymentStatus = 'created' | 'active' | 'processing' | 'confirmed' | 'failed' | 'expired';
export type RefundStatus = 'requested' | 'processing' | 'confirmed' | 'failed';
export type PayoutStatus = 'received' | 'validating' | 'processing' | 'completed' | 'completed_with_errors' | 'failed';

export type TerminalTransferStatus = Extract<TransferStatus, 'confirmed' | 'failed'>;
export type TerminalPaymentStatus = Extract<PaymentStatus, 'confirmed' | 'failed' | 'expired'>;

export interface Money {
  amount: string;
  currency: Currency;
}

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    requestId: string;
    timestamp: string;
  };
}

export interface TransferPreviewRequest {
  recipient: string;
  amount: string;
  note?: string;
}

export interface TransferPreviewResponse {
  recipient: string;
  grossAmount: string;
  estimatedFee: string;
  netAmount: string;
  currency: Currency;
}

export interface CreateTransferRequest extends TransferPreviewRequest {
  senderAccountId: string;
}

export interface TransferDto {
  id: string;
  senderAccountId: string;
  recipient: string;
  amount: string;
  feeAmount: string;
  netAmount: string;
  currency: Currency;
  note?: string;
  status: TransferStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentIntentRequest {
  merchantAccountId: string;
  amount: string;
  expiresAt: string;
  metadata?: Record<string, string>;
}

export interface PaymentIntentDto {
  id: string;
  merchantAccountId: string;
  amount: string;
  currency: Currency;
  status: PaymentStatus;
  expiresAt: string;
  checkoutUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConfirmPaymentIntentRequest {
  payerAccountId: string;
}

export interface WebhookEventEnvelope<T = Record<string, unknown>> {
  eventId: string;
  eventType: string;
  objectId: string;
  timestamp: string;
  payload: T;
}
