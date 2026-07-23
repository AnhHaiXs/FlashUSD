export interface AppEnv {
  port: number;
  redisUrl: string;
  auth: {
    adminToken: string;
    merchantToken: string;
    userToken: string;
  };
  webhookSigningSecret: string;
}

export function loadEnv(): AppEnv {
  return {
    port: Number(process.env.FLASHUSD_API_PORT ?? 4000),
    redisUrl: process.env.FLASHUSD_REDIS_URL ?? 'redis://localhost:6379',
    auth: {
      adminToken: process.env.FLASHUSD_AUTH_ADMIN_TOKEN ?? 'admin-token',
      merchantToken: process.env.FLASHUSD_AUTH_MERCHANT_TOKEN ?? 'merchant-token',
      userToken: process.env.FLASHUSD_AUTH_USER_TOKEN ?? 'user-token',
    },
    webhookSigningSecret:
      process.env.FLASHUSD_WEBHOOK_SIGNING_SECRET ?? 'flashusd_local_webhook_secret',
  };
}
