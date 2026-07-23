import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { PermissionError } from '../errors/app-error.js';
import { getRequestContext } from '../http/request-context.js';

@Injectable()
export class RoleGuard implements CanActivate {
  public constructor(private readonly allowedRoles: Array<'admin' | 'merchant' | 'user'>) {}

  public canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const requestContext = getRequestContext(request);

    if (!requestContext.role || !this.allowedRoles.includes(requestContext.role)) {
      throw new PermissionError();
    }

    return true;
  }
}
