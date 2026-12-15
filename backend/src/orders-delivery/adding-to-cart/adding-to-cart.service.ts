import {
  HttpException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Pool } from 'pg';
import { CreateCartDTO } from 'src/DTOs/orders-delivery/createcartDto';

type CartIDProps = {
  id: number;
};

type ProductDataProps = {
  id: string;
  name: string;
  price: number;
  url: string;
  quantity: number;
};

@Injectable()
export class CartValidationService {
  constructor(@Inject('PG_POOL') private readonly db: Pool) {}

  async validateCartCreation(body: CreateCartDTO, userSub: string) {
    const client = await this.db.connect();
    const { items } = body;
    const userId = userSub;

    try {
      await client.query('BEGIN');

      //check for existing cart

      const cartResult = await client.query<CartIDProps>(
        `
            SELECT id
            FROM new_cart
            WHERE user_id = $1
            AND cart_status = 'active'
            FOR UPDATE
          `,
        [userId],
      );

      let cartId: number;

      if (cartResult.rows.length > 0) {
        cartId = cartResult.rows[0].id;

        const existingItems = await client.query(
          `
          SELECT product_id, quantity
          FROM new_cart_items
          WHERE new_cart_id = $1
          `,
          [cartId],
        );

        console.log('Existing cart items:', existingItems.rows);
      } else {
        const newCart = await client.query<CartIDProps>(
          `
            INSERT INTO new_cart (user_id)
            VALUES ($1)
            ON CONFLICT (user_id) WHERE cart_status = 'active'
            DO UPDATE SET updated_at = NOW()
            RETURNING id
          `,
          [userId],
        );

        cartId = newCart.rows[0].id;
      }

      if (!cartId) {
        throw new InternalServerErrorException(
          'Failed to create or retrieve active cart',
        );
      }

      const incomingProductIds = items.map((item) => item.productId);

      // Delete items that are no longer in the frontend cart
      await client.query(
        `
        DELETE FROM new_cart_items
        WHERE new_cart_id = $1
        AND NOT (product_id = ANY($2::bigint[]))
  `,
        [cartId, incomingProductIds],
      );

      //loop through items and insert into cart items including the just recieved cart id
      for (const item of items) {
        const CartItems = await client.query(
          `
            INSERT INTO new_cart_items (
              new_cart_id,
              product_id,
              quantity
            )
            VALUES ($1, $2, $3)
            ON CONFLICT (new_cart_id, product_id)
            DO UPDATE SET
              quantity = EXCLUDED.quantity,
              updated_at = NOW()
            `,
          [cartId, item.productId, item.quantity],
        );

        if (CartItems.rowCount === 0) {
          throw new InternalServerErrorException('failed to add cart items');
        }
      }

      let totalItemPrice = 0;
      const productData: ProductDataProps[] = [];
      // looping throught items to get each products price
      for (const item of items) {
        const productResult = await client.query<ProductDataProps>(
          `SELECT
                  p.id,
                  p.name,
                  p.price,
                  p.in_stock,
                  img.url AS image,
                  nci.quantity
              FROM new_products AS p
              INNER JOIN new_images AS img
                  ON img.product_id = p.id
              INNER JOIN new_cart_items AS nci
                  ON p.legacy_product_id = nci.product_id
              WHERE p.legacy_product_id = $1
              AND nci.new_cart_id = $2
              LIMIT 1;`,
          [item.productId, cartId],
        );

        // Product doesn't exist
        if (productResult.rowCount === 0) {
          throw new NotFoundException('Product not found');
        }

        productData.push(productResult.rows[0]);
        const productPrice = Number(productResult.rows[0].price);

        // Calculate total
        const totalPrice =
          productPrice * Number(productResult.rows[0].quantity);
        const totalPriceINaira = totalPrice * 1400;
        totalItemPrice += totalPriceINaira;
      }

      await client.query('COMMIT');
      return {
        totalItemPrice,
        productData,
      };
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('validating cart error:', err);
      if (err instanceof HttpException) throw err;
      throw new InternalServerErrorException('failed to validate cart');
    } finally {
      client.release();
    }
  }
}
