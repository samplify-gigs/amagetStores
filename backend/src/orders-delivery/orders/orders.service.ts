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
      const result = await this.db.query<OrderSummary>(
        `
        SELECT
          no.id AS order_id,
          no.order_number,
          COALESCE(
            SUM(noi.quantity * noi.unit_price),
            0
          ) AS subtotal,
          no.delivery_fee,
          no.total_amount
        FROM new_order no
        LEFT JOIN new_order_items noi
          ON noi.order_id = no.id
        WHERE no.user_id = $1
          AND no.status = 'pending'
        GROUP BY
          no.id,
          no.order_number,
          no.delivery_fee,
          no.total_amount
        ORDER BY no.created_at DESC
        LIMIT 1;
      `,
        [userSub],
      );

      if (result.rowCount === 0) {
        return null;
      }

      const order = result.rows[0];
      const total_price = Number(order.subtotal);

      return total_price ;
    } catch (err) {
      console.error('Failed to fetch order details:', err);

      throw new InternalServerErrorException(
        'Could not retrieve order details',
      );
    }
  }
}
