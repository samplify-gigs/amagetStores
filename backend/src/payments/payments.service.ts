import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Pool } from 'pg';
import { CreateOrderDto } from 'src/DTOs/payments/checkingOrders';

interface CartId {
  id: number;
}

interface ItemsResultProps {
  product_id: number;
  quantity: number;
  name: string;
  unit_price: number;
}

@Injectable()
export class PaymentService {
  constructor(@Inject('PG_POOL') private readonly db: Pool) {}

  //fetch orderItems to be paid for
  async createOrder(userId: string, dto: CreateOrderDto) {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');

      // 1. Find the user's active cart
      const cartResult = await client.query<CartId>(
        `
      SELECT id
      FROM new_cart
      WHERE user_id = $1
      AND cart_status = 'active'
      `,
        [userId],
      );

      const cart = cartResult.rows[0];

      if (!cart) {
        throw new NotFoundException('no active cart');
      }

      // 2. Retrieve cart items and actual product details
      const itemsResult = await client.query<ItemsResultProps>(
        `
      SELECT
        ci.product_id,
        ci.quantity,
        p.name AS product_name,
        p.price AS unit_price
      FROM new_cart_items ci
      INNER JOIN new_products p
        ON p.legacy_product_id = ci.product_id
      WHERE ci.new_cart_id = $1
      `,
        [cart.id],
      );

      const items = itemsResult.rows;

      if (items.length === 0) {
        throw new BadRequestException('Your cart is empty');
      }

      // 3. Calculate subtotal
      const preSubtotal = items.reduce(
        (total, item) => total + Number(item.unit_price) * item.quantity,
        0,
      );

      const subtotal = preSubtotal * 1400;

      // 4. Calculate total
      const deliveryFee = Number(dto.delivery.fee);
      const totalAmount = subtotal + deliveryFee;

      // 6. Insert order
      const orderResult = await client.query(
        `
      INSERT INTO new_order (
        delivery_location_id,
        state_id,
        payment_method,
        delivery_address,
        subtotal,
        delivery_fee,
        total_amount,
        delivery_type
      )
      $1,$2,$3,$4,$5,$6,$7,$8
      `,
        [
          dto.delivery.location.id,
          String(dto.delivery.location.state_id),
          dto.paymentMethod,
          dto.delivery.location.address,
          subtotal,
          deliveryFee,
          totalAmount,
          dto.delivery.label,
        ],
      );

      const order = orderResult.rows[0];

      if (!order) {
        throw new NotFoundException('failed update order');
      }

      await client.query('COMMIT');

      return {
        message: 'Order created successfully',
        order,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
