import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { createTestApp } from '../test-app.js';

describe('API contracts', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('supports transfer preview/create/get contracts', async () => {
    const preview = await request(app.getHttpServer())
      .post('/v1/transfers/preview')
      .set('Authorization', 'Bearer user-token')
      .send({ recipient: 'arc_friend_wallet_999', amount: '25.000000' });

    expect(preview.status).toBe(201);
    expect(preview.body.netAmount).toBeDefined();

    const create = await request(app.getHttpServer())
      .post('/v1/transfers')
      .set('Authorization', 'Bearer user-token')
      .set('Idempotency-Key', 'idem-transfer-001')
      .send({ senderAccountId: 'acct_user_001', recipient: 'arc_friend_wallet_999', amount: '25.000000' });

    expect(create.status).toBe(201);

    const getById = await request(app.getHttpServer())
      .get(`/v1/transfers/${create.body.id}`)
      .set('Authorization', 'Bearer user-token');

    expect(getById.status).toBe(200);
    expect(getById.body.status).toBe('confirmed');
  });

  it('supports payment intent create/get/confirm contracts', async () => {
    const createIntent = await request(app.getHttpServer())
      .post('/v1/payments/intents')
      .set('Authorization', 'Bearer merchant-token')
      .set('Idempotency-Key', 'idem-payment-001')
      .send({
        merchantAccountId: 'acct_merchant_001',
        amount: '15.000000',
        expiresAt: new Date(Date.now() + 60_000).toISOString(),
      });

    expect(createIntent.status).toBe(201);

    const getIntent = await request(app.getHttpServer())
      .get(`/v1/payments/intents/${createIntent.body.id}`)
      .set('Authorization', 'Bearer merchant-token');

    expect(getIntent.status).toBe(200);

    const confirmIntent = await request(app.getHttpServer())
      .post(`/v1/payments/intents/${createIntent.body.id}/confirm`)
      .set('Authorization', 'Bearer user-token')
      .set('Idempotency-Key', 'idem-payment-confirm-001')
      .send({ payerAccountId: 'acct_user_001' });

    expect(confirmIntent.status).toBe(201);
    expect(confirmIntent.body.status).toBe('confirmed');
  });
});
