import { Body, Controller, Get, Req, UseGuards } from '@nestjs/common';
import { OrdersFeeService } from './orders.service';
import {
  type AuthenticatedRequest,
  JwtAuthGuard,
} from 'src/auth/AuthGuards/authgard';

@Controller('orders')
export class OrderController {
  constructor(private readonly getFullDeliveryItems: OrdersFeeService) {}

  @Get('get-delivery-details-fee')
  getOrderDeliveryLocations() {
    return this.getFullDeliveryItems.getDeliveryFee();
  }

  @Get('get-total-price')
  @UseGuards(JwtAuthGuard)
  getTotalPrice(@Req() req: AuthenticatedRequest) {
    const userSub = req.user!.sub;
    console.log('user for orders:', userSub);
    return this.getFullDeliveryItems.getOrderDetailesUserid(userSub);
  }
}
