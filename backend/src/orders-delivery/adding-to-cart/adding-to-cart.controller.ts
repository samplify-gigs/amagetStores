import {
  Body,
  Controller,
  Post,
  ValidationPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import { CartValidationService } from './adding-to-cart.service';
import { CreateCartDTO } from 'src/DTOs/orders-delivery/createcartDto';
import {
  type AuthenticatedRequest,
  JwtAuthGuard,
} from 'src/auth/AuthGuards/authgard';

@Controller('cart-items')
@UseGuards(JwtAuthGuard)
export class CartValidationController {
  constructor(private readonly CartValidate: CartValidationService) {}

  @Post('insert-into-cart')
  InsertUserId(
    @Req() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) body: CreateCartDTO,
  ) {
    const userSub = req.user!.sub;
    return this.CartValidate.validateCartCreation(body, userSub);
  }
}
