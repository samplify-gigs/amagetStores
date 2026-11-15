import { Controller, Get, UseGuards } from '@nestjs/common';
import { OrdersDeliveryService } from './orders-delivery.service';
import { JwtAuthGuard } from 'src/auth/AuthGuards/authgard';

@Controller('orders-delivery')
@UseGuards(JwtAuthGuard)
export class OrdersDeliveryController {
  constructor(private readonly fetchDeliveryOptions: OrdersDeliveryService) {}

  @Get('')
  async fetchItems() {
    return this.fetchDeliveryOptions.fetchLocationDetails();
  }
}
