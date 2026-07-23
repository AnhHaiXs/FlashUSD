import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { createTestApp } from '../test-app.js';

describe('Smoke E2E', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('P2P send flow', async () => {
    const result = await request(app.getHttpServer())
      .post('/v1/transfers')
      .set('Authorization', 'Bearer user-token')
      .set('Idempotency-Key', 'idem-e2e-transfer-001')
      .send({ senderAccountId: 'acct_user_001', recipient: 'arc_friend_wallet_e2e', amount: '5.000000' });

    expect(result.status).toBe(201);
    expect(result.body.status).toBe('confirmed');
  });

  it('Merchant pay flow', async () => {
    const createIntent = await request(app.getHttpServer())
      .post('/v1/payments/intents')
      .set('Authorization', 'Bearer merchant-token')
      .set('Idempotency-Key', 'idem-e2e-payment-create')
      .send({
        merchantAccountId: 'acct_merchant_001',
        amount: '7.000000',
        expiresAt: new Date(Date.now() + 90_000).toISOString(),
      });

    const confirm = await request(app.getHttpServer())
      .post(`/v1/payments/intents/${createIntent.body.id}/confirm`)
      .set('Authorization', 'Bearer user-token')
      .set('Idempotency-Key', 'idem-e2e-payment-confirm')
      .send({ payerAccountId: 'acct_user_001' });

    expect(confirm.status).toBe(201);
    expect(confirm.body.status).toBe('confirmed');
  });

  it('Webhook eventual delivery baseline', async () => {
    const configure = await request(app.getHttpServer())
      .post('/v1/webhooks/endpoints')
      .set('Authorization', 'Bearer merchant-token')
      .set('Idempotency-Key', 'idem-webhook-endpoint-001')
      .send({ merchantId: 'acct_merchant_001', url: 'http://127.0.0.1:9/unreachable' });

    expect(configure.status).toBe(201);

    const transfer = await request(app.getHttpServer())
      .post('/v1/transfers')
      .set('Authorization', 'Bearer user-token')
      .set('Idempotency-Key', 'idem-webhook-trigger-001')
      .send({ senderAccountId: 'acct_user_001', recipient: 'arc_no_wallet', amount: '3.000000' });

    expect(transfer.status).toBe(201);

    await new Promise((resolve) => setTimeout(resolve, 800));

    const deliveries = await request(app.getHttpServer())
      .get('/v1/webhooks/deliveries')
      .set('Authorization', 'Bearer admin-token');

    expect(deliveries.status).toBe(200);
    expect(Array.isArray(deliveries.body)).toBe(true);
    expect(deliveries.body.length).toBeGreaterThan(0);
  });
});
