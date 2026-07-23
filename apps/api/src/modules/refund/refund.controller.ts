import { Controller, Get, HttpStatus } from '@nestjs/common';

@Controller('/v1/refunds')
export class RefundController {
  @Get('/health')
  public health(): { status: string; code: number } {
    return { status: 'refund module placeholder', code: HttpStatus.NOT_IMPLEMENTED };
  }
}
