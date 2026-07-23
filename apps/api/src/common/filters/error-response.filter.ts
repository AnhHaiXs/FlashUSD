import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from '../errors/app-error.js';
import { getRequestContext } from '../http/request-context.js';

@Catch()
export class ErrorResponseFilter implements ExceptionFilter {
  public catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<FastifyRequest>();
    const response = ctx.getResponse<FastifyReply>();
    const requestContext = getRequestContext(request);

    if (exception instanceof AppError) {
      response.status(exception.status).send({
        error: {
          code: exception.code,
          message: exception.message,
          requestId: requestContext.requestId,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    if (exception instanceof HttpException) {
      response.status(exception.getStatus()).send({
        error: {
          code: 'HTTP_EXCEPTION',
          message: exception.message,
          requestId: requestContext.requestId,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    response.status(500).send({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error',
        requestId: requestContext.requestId,
        timestamp: new Date().toISOString(),
      },
    });
  }
}
