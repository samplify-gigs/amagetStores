import {
  Body,
  Controller,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { PaymentService } from './payments.service';
import { CreateOrderDto } from 'src/DTOs/payments/checkingOrders';
import {
  type AuthenticatedRequest,
  JwtAuthGuard,
} from 'src/auth/AuthGuards/authgard';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  createOrder(
    @Body(new ValidationPipe()) dto: CreateOrderDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user!.sub;
    return this.paymentService.createOrder(userId, dto);
  }
}
