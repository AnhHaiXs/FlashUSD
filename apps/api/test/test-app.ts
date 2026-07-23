import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from '../src/app.module.js';
import { ErrorResponseFilter } from '../src/common/filters/error-response.filter.js';
import { RequestContextInterceptor } from '../src/common/interceptors/request-context.interceptor.js';

export async function createTestApp(): Promise<NestFastifyApplication> {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());
  app.useGlobalInterceptors(new RequestContextInterceptor());
  app.useGlobalFilters(new ErrorResponseFilter());
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  return app;
}
