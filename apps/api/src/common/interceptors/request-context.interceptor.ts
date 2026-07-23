import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import type { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import type { FastifyRequest } from 'fastify';
import { attachRequestContext, getRequestContext } from '../http/request-context.js';

@Injectable()
export class RequestContextInterceptor implements NestInterceptor {
  public intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const reply = context.switchToHttp().getResponse();
    attachRequestContext(request, reply);

    return next.handle().pipe(
      tap(() => {
        const requestContext = getRequestContext(request);
        reply.header('x-request-id', requestContext.requestId);
      }),
    );
  }
}
