import { Controller, Get, HttpStatus } from '@nestjs/common';

@Controller('/v1/payouts')
export class PayoutController {
  @Get('/health')
  public health(): { status: string; code: number } {
    return { status: 'payout module placeholder', code: HttpStatus.NOT_IMPLEMENTED };
  }
}
