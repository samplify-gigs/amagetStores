import {
  BadRequestException,
  ConflictException,
  HttpException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { randomInt } from 'crypto';
import { Pool } from 'pg';
import { CheckoutDto } from 'src/DTOs/orders-delivery/checkoutDto';

type ProductProps = {
  cartId: number;
  product_id: number;
  quantity: number;
  name: string;
  price: number;
  url: string;
  in_stock: boolean;
};

const USD_TO_NGN = Number(process.env.USD_TO_NGN ?? 1400);

@Injectable()
export class CheckoutService {
  constructor(@Inject('PG_POOL') private readonly db: Pool) {}

  async CheckoutDetails(body: CheckoutDto, userSub: string) {
    const client = await this.db.connect();
    const {
      name,
      email,
      phoneNo,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
    } = body;
    const userId = userSub;

    function generateOrderNoSuffix(length = 8) {
      const characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

      return Array.from(
        { length },
        () => characters[randomInt(characters.length)],
      ).join('');
    }

    const date = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Lagos',
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    })
      .format(new Date())
      .replace(/\//g, '');
    const custNumber = 1000 + randomInt(9000);

    const orderNumber = `${date}-AMGCUS-${custNumber}-${generateOrderNoSuffix()}`;

    try {
      await client.query('BEGIN');
      // fetch product details from new_products table for validation
      const getProductDetails = await client.query<ProductProps>(
        `
             SELECT
          ci.product_id,
          ci.quantity,
          p.name,
          p.price,
          p.in_stock,
          i.url
        FROM new_cart c
        JOIN new_cart_items ci ON ci.new_cart_id = c.id
        JOIN new_products p ON p.legacy_product_id = ci.product_id
        LEFT JOIN LATERAL (
          SELECT url FROM new_images
          WHERE product_id = p.id
          ORDER BY id ASC LIMIT 1
        ) i ON TRUE
        WHERE c.user_id = $1
          AND c.cart_status = 'active'
        FOR UPDATE OF c 
                        `,
        [userId],
      );
      if (getProductDetails.rowCount === 0) {
        throw new BadRequestException('Your cart is empty');
      }

      const products = getProductDetails.rows;

      const unavailable = products.filter((p) => !p.in_stock);
      if (unavailable.length > 0) {
        throw new ConflictException(
          `Out of stock: ${unavailable.map((p) => p.name).join(', ')}`,
        );
      }

      const lines = products.map((p) => ({
        ...p,
        unitPrice: Math.round(Number(p.price) * USD_TO_NGN),
      }));
      const total = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);

      //insert into order table

      const insertToOrder = await client.query<{
        id: number;
        order_number: string;
      }>(
        `
              INSERT INTO new_order (
                order_number,
                user_id,
                customer_name,
                customer_email,
                customer_phone, 
                address_line1,
                address_line2,
                city,
                state,
                postal_code,
                country,
                subtotal
              )
              VALUES ($1, $2, $3, $4, $5,$6,$7,$8,$9,$10, $11, $12)

              ON CONFLICT (user_id) WHERE status = 'pending'
              DO UPDATE SET
                customer_name = EXCLUDED.customer_name,
                customer_email = EXCLUDED.customer_email,
                customer_phone = EXCLUDED.customer_phone,
                address_line1  = EXCLUDED.address_line1,
                address_line2  = EXCLUDED.address_line2,
                city           = EXCLUDED.city,
                state          = EXCLUDED.state,
                postal_code    = EXCLUDED.postal_code,
                country        = EXCLUDED.country,
                subtotal = EXCLUDED.subtotal,
                updated_at     = NOW()


              RETURNING id,order_number
            `,
        [
          orderNumber,
          userId,
          name,
          email,
          phoneNo,
          addressLine1,
          addressLine2 ?? null,
          city,
          state,
          postalCode ?? null,
          country,
          total,
        ],
      );

      // confirming it was really sent to order
      if (insertToOrder.rowCount === 0) {
        throw new InternalServerErrorException(
          'failed to insert user into order',
        );
      }

      const { id: orderId, order_number } = insertToOrder.rows[0];

      await client.query(
        `DELETE FROM new_order_items
          WHERE order_id = $1 AND NOT (product_id = ANY($2::bigint[]))`,
        [orderId, lines.map((l) => l.product_id)],
      );

      await client.query(
        `
          INSERT INTO new_order_items (order_id, product_id, product_name, quantity, unit_price)
          SELECT $1, t.product_id, t.name, t.quantity, t.unit_price
          FROM unnest($2::bigint[], $3::text[], $4::int[], $5::numeric[])
            AS t(product_id, name, quantity, unit_price)
          ON CONFLICT (order_id, product_id)
          DO UPDATE SET
            product_name = EXCLUDED.product_name,
            quantity     = EXCLUDED.quantity,
            unit_price   = EXCLUDED.unit_price
          `,
        [
          orderId,
          lines.map((l) => l.product_id),
          lines.map((l) => l.name),
          lines.map((l) => l.quantity),
          lines.map((l) => l.unitPrice),
        ],
      );

      await client.query(
        `
            INSERT INTO new_deliveries (
              order_number,
              customer_name,
              phone_number,
              address_line1,
              address_line2,
              city,
              state,
              postal_code,
              country
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            ON CONFLICT (order_number)
            DO UPDATE SET
              customer_name = EXCLUDED.customer_name,
              phone_number  = EXCLUDED.phone_number,
              address_line1 = EXCLUDED.address_line1,
              address_line2 = EXCLUDED.address_line2,
              city          = EXCLUDED.city,
              state         = EXCLUDED.state,
              postal_code   = EXCLUDED.postal_code,
              country       = EXCLUDED.country,
              updated_at    = NOW()
            `,
        [
          order_number,
          name,
          phoneNo,
          addressLine1,
          addressLine2 ?? null,
          city,
          state,
          postalCode ?? null,
          country,
        ],
      );

      await client.query('COMMIT');
      return { orderNumber: order_number, total };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => undefined);
      console.error('checkout error:', err);
      if (err instanceof HttpException) throw err;
      throw new InternalServerErrorException('failed to validate order');
    } finally {
      client.release();
    }
  }
}
