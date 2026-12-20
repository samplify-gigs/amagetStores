import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { Pool } from 'pg';

export interface DeliveryOption {
  id: number;
  method: string;
  fee: number;
}

export interface DeliveryLocation {
  locationid: string;
  stateid: number;
  name: string;
  address: string;
  delivery_options: DeliveryOption[];
}

export interface PriceProps {
  total_price: number;
}

export interface OrderSummary {
  order_id: number;
  order_number: string;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
}

type OrderItemRow = {
  product_id: string | number;
  product_name: string;
  quantity: number;
  unit_price: string; // pg returns numeric as string
};

@Injectable()
export class OrdersFeeService {
  constructor(@Inject('PG_POOL') private readonly db: Pool) {}

  async getDeliveryFee() {
    try {
      const getDeliverydetails = await this.db.query<DeliveryLocation>(`

        select id as locationId, stateid, name, address,
          json_agg(json_build_object('id', id, 'method', method, 'fee', fee ::float)
          order by method) as delivery_options
          from delivery_location_methods
          group by id,stateid, name,address
          order by name
        `);

      const locationDetails = getDeliverydetails.rows;

      return locationDetails;
    } catch (err) {
      console.error('orders error:', err);
      throw new InternalServerErrorException(
        'couldnt complete delivery fee from order',
      );
    }
  }

  async getOrderDetailesUserid(userSub: string) {
    try {
      // 1. the user's latest pending order
      const orderResult = await this.db.query<{
        order_id: number;
        order_number: string;
        delivery_fee: string | null;
        total_amount: string | null;
      }>(
        `
      SELECT
        no.id AS order_id,
        no.order_number,
        no.delivery_fee,
        no.total_amount
      FROM new_order no
      WHERE no.user_id = $1
        AND no.status = 'pending'
      ORDER BY no.created_at DESC
      LIMIT 1
      `,
        [userSub],
      );

      if (orderResult.rowCount === 0) {
        return null;
      }

      const order = orderResult.rows[0];

      // 2. that order's items
      const itemsResult = await this.db.query<OrderItemRow>(
        `
      SELECT
        noi.product_id,
        noi.product_name,
        noi.quantity,
        noi.unit_price
      FROM new_order_items noi
      WHERE noi.order_id = $1
      ORDER BY noi.id ASC
      `,
        [order.order_id],
      );

      const items = itemsResult.rows.map((row) => {
        const unitPrice = Number(row.unit_price);
        return {
          productId: row.product_id,
          name: row.product_name,
          quantity: row.quantity,
          unitPrice,
          lineTotal: unitPrice * row.quantity, // price total for this item
        };
      });

      const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);

      return {
        orderId: order.order_id,
        orderNumber: order.order_number,
        items,
        subtotal,
        deliveryFee: Number(order.delivery_fee ?? 0),
        totalAmount: Number(order.total_amount ?? subtotal),
      };
    } catch (err) {
      console.error('Failed to fetch order details:', err);
      throw new InternalServerErrorException(
        'Could not retrieve order details',
      );
    }
  }
}
