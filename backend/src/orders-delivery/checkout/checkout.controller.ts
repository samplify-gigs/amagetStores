import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { CheckoutService } from './checkout.service';
import { CheckoutDto } from 'src/DTOs/orders-delivery/checkoutDto';
import {
  type AuthenticatedRequest,
  JwtAuthGuard,
} from 'src/auth/AuthGuards/authgard';

@Controller('checkout')
@UseGuards(JwtAuthGuard)
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Post('checkout-validate')
  checkoutItems(
    @Req() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) body: CheckoutDto,
  ) {
    const userSub = req.user!.sub;
    return this.checkoutService.CheckoutDetails(body, userSub);
  }
}
