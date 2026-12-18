import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Post,
  RawBodyRequest,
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

  @Get('initialize_payment')
  createPayment(@Req() req: AuthenticatedRequest) {
    const userId = req.user!.sub;
    return this.paymentService.initTransaction(userId);
  }

  @Post('finalize-order')
  createOrder(
    @Body(new ValidationPipe()) dto: CreateOrderDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user!.sub;
    console.log('payment dto:', dto);
    return this.paymentService.createOrder(userId, dto);
  }

  @Post('verify-payment')
  paymentVerify(
    @Body() Body: { reference: string },
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user!.sub;
    const { reference } = Body;

    return this.paymentService.verifyPayment(reference, userId);
  }

  @Post('display-order-details')
  orderDisplay(
    @Body() Body: { reference: string },
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user!.sub;
    const { reference } = Body;

    return this.paymentService.displayOrderDetails(userId, reference);
  }

  
}
