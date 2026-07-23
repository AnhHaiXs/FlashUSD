import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

export type AccountRole = 'user' | 'merchant' | 'admin';

export interface AccountRecord {
  id: string;
  email: string;
  role: AccountRole;
}

export interface WalletRecord {
  id: string;
  accountId: string;
  address: string;
  balanceUsdc: string;
}

export interface TransferRecord {
  id: string;
  senderAccountId: string;
  recipient: string;
  amountUsdc: string;
  feeUsdc: string;
  netUsdc: string;
  note?: string;
  status: 'created' | 'submitted' | 'confirmed' | 'failed';
  stateTimeline: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  merchantAccountId: string;
  payerAccountId?: string;
  amountUsdc: string;
  status: 'created' | 'active' | 'processing' | 'confirmed' | 'failed' | 'expired';
  expiresAt: string;
  checkoutToken: string;
  metadata?: Record<string, string>;
  stateTimeline: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface WebhookEndpointRecord {
  id: string;
  merchantId: string;
  url: string;
  secretHash: string;
  createdAt: string;
}

export interface WebhookDeliveryRecord {
  id: string;
  eventId: string;
  endpointId: string;
  endpointUrl: string;
  eventType: string;
  objectId: string;
  payload: Record<string, unknown>;
  signature: string;
  status: 'scheduled' | 'retrying' | 'delivered' | 'dead_lettered';
  attemptCount: number;
  nextAttemptAt?: string;
  lastResponseCode?: number;
  lastError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorId?: string;
  action: string;
  objectType: string;
  objectId: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface ApiKeyRecord {
  id: string;
  ownerAccountId: string;
  keyHash: string;
  keyPrefix: string;
  revokedAt?: string;
  createdAt: string;
}

export interface RefundRecord {
  id: string;
  paymentId: string;
  amountUsdc: string;
  status: 'requested' | 'processing' | 'confirmed' | 'failed';
  reason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PayoutBatchRecord {
  id: string;
  merchantId: string;
  status: 'received' | 'validating' | 'processing' | 'completed' | 'completed_with_errors' | 'failed';
  totalItems: number;
  successItems: number;
  failedItems: number;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class InMemoryDatabaseService {
  public readonly accounts = new Map<string, AccountRecord>();
  public readonly wallets = new Map<string, WalletRecord>();
  public readonly transfers = new Map<string, TransferRecord>();
  public readonly payments = new Map<string, PaymentRecord>();
  public readonly webhookEndpoints = new Map<string, WebhookEndpointRecord>();
  public readonly webhookDeliveries = new Map<string, WebhookDeliveryRecord>();
  public readonly auditLogs = new Map<string, AuditLogRecord>();
  public readonly apiKeys = new Map<string, ApiKeyRecord>();
  public readonly refunds = new Map<string, RefundRecord>();
  public readonly payoutBatches = new Map<string, PayoutBatchRecord>();

  public constructor() {
    const userId = 'acct_user_001';
    const merchantId = 'acct_merchant_001';
    const adminId = 'acct_admin_001';

    this.accounts.set(userId, { id: userId, email: 'user@flashusd.local', role: 'user' });
    this.accounts.set(merchantId, {
      id: merchantId,
      email: 'merchant@flashusd.local',
      role: 'merchant',
    });
    this.accounts.set(adminId, { id: adminId, email: 'admin@flashusd.local', role: 'admin' });

    this.wallets.set('wallet_user_001', {
      id: 'wallet_user_001',
      accountId: userId,
      address: 'arc_user_wallet_001',
      balanceUsdc: '1200.000000',
    });

    this.wallets.set('wallet_merchant_001', {
      id: 'wallet_merchant_001',
      accountId: merchantId,
      address: 'arc_merchant_wallet_001',
      balanceUsdc: '350.000000',
    });
  }

  public createId(prefix: string): string {
    return `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 20)}`;
  }
}
