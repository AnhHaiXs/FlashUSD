import { randomUUID } from 'node:crypto';
import type { FastifyReply, FastifyRequest } from 'fastify';

export interface RequestContextData {
  requestId: string;
  actorId?: string;
  role?: 'admin' | 'merchant' | 'user';
}

const CONTEXT_KEY = '__flashusdRequestContext';

export function attachRequestContext(request: FastifyRequest, _reply: FastifyReply): void {
  const requestAny = request as FastifyRequest & { [CONTEXT_KEY]?: RequestContextData };
  const requestId =
    (request.headers['x-request-id'] as string | undefined) ?? `req_${randomUUID().replace(/-/g, '')}`;

  if (!requestAny[CONTEXT_KEY]) {
    requestAny[CONTEXT_KEY] = { requestId };
    return;
  }

  requestAny[CONTEXT_KEY].requestId = requestAny[CONTEXT_KEY].requestId || requestId;
}

export function getRequestContext(request: FastifyRequest): RequestContextData {
  const requestAny = request as FastifyRequest & { [CONTEXT_KEY]?: RequestContextData };
  const existing = requestAny[CONTEXT_KEY];
  if (existing) {
    return existing;
  }

  const context: RequestContextData = { requestId: `req_${randomUUID().replace(/-/g, '')}` };
  requestAny[CONTEXT_KEY] = context;
  return context;
}
