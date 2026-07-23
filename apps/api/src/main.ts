import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import helmet from '@fastify/helmet';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { loadEnv } from './config/env.js';
import { RequestContextInterceptor } from './common/interceptors/request-context.interceptor.js';
import { ErrorResponseFilter } from './common/filters/error-response.filter.js';

async function bootstrap(): Promise<void> {
  const env = loadEnv();
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());

  await app.register(helmet);

  const swaggerConfig = new DocumentBuilder()
    .setTitle('FlashUSD API')
    .setDescription('FlashUSD V1 REST API')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const swaggerDoc = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('/docs', app, swaggerDoc);

  app.useGlobalInterceptors(new RequestContextInterceptor());
  app.useGlobalFilters(new ErrorResponseFilter());

  await app.listen(env.port, '0.0.0.0');
}

void bootstrap();
