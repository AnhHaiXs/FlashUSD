import { Injectable } from '@nestjs/common';
import pino, { type Logger } from 'pino';

@Injectable()
export class LoggerService {
  private readonly logger: Logger =
    process.env.NODE_ENV === 'production'
      ? pino({ level: 'info' })
      : pino({
          level: 'debug',
          transport: {
            target: 'pino-pretty',
          },
        });

  public info(message: string, data?: Record<string, unknown>): void {
    this.logger.info({ ...data }, message);
  }

  public error(message: string, data?: Record<string, unknown>): void {
    this.logger.error({ ...data }, message);
  }
}
