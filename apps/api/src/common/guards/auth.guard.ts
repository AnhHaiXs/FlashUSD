import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { AuthError } from '../errors/app-error.js';
import { loadEnv } from '../../config/env.js';
import { getRequestContext } from '../http/request-context.js';

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly env = loadEnv();

  public canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const authorization = request.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      throw new AuthError();
    }

    const token = authorization.substring('Bearer '.length);
    const requestContext = getRequestContext(request);

    if (token === this.env.auth.adminToken) {
      requestContext.role = 'admin';
      requestContext.actorId = 'admin_actor';
      return true;
    }

    if (token === this.env.auth.merchantToken) {
      requestContext.role = 'merchant';
      requestContext.actorId = 'merchant_actor';
      return true;
    }

    if (token === this.env.auth.userToken) {
      requestContext.role = 'user';
      requestContext.actorId = 'user_actor';
      return true;
    }

    throw new AuthError();
  }
}
