import {
  BadRequestException,
  HttpException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Pool } from 'pg';
import { CreateCartDTO } from 'src/DTOs/orders-delivery/createcartDto';

const MAX_QTY = 5;
const USD_TO_NGN = Number(process.env.USD_TO_NGN ?? 1400); 

type ProductRow = {
  id: string;
  productId: string; // legacy_product_id
  name: string;
  price: string; 
  in_stock: boolean;
  image: string | null;
};

@Injectable()
export class CartValidationService {
  constructor(@Inject('PG_POOL') private readonly db: Pool) {}

  async validateCartCreation(body: CreateCartDTO, userId: string) {
    // merged duplicates to ensure max on the merged total
    const merged = new Map<number, number>();
    for (const { productId, quantity } of body.items) {
      const qty = (merged.get(productId) ?? 0) + quantity;
      if (qty > MAX_QTY) {
        throw new BadRequestException(
          `Quantity for product ${productId} cannot be more than ${MAX_QTY}`,
        );
      }
      merged.set(productId, qty);
    }
    const ids = [...merged.keys()];
    const qtys = ids.map((id) => merged.get(id)!);

    const client = await this.db.connect();
    try {
      
      const { rows: products } = await client.query<ProductRow>(
        `
        SELECT
          p.id,
          p.legacy_product_id AS "productId",
          p.name,
          p.price,
          p.in_stock,
          (SELECT i.url FROM new_images i
            WHERE i.product_id = p.id
            ORDER BY i.id LIMIT 1) AS image
        FROM new_products p
        WHERE p.legacy_product_id = ANY($1::bigint[])
        `,
        [ids],
      );

      if (products.length !== ids.length) {
        const found = new Set(products.map((p) => Number(p.productId)));
        const missing = ids.filter((id) => !found.has(id));
        throw new NotFoundException(`Product not found: ${missing.join(', ')}`);
      }

      
      await client.query('BEGIN');

      const cart = await client.query<{ id: number }>(
        `
        INSERT INTO new_cart (user_id)
        VALUES ($1)
        ON CONFLICT (user_id) WHERE cart_status = 'active'
        DO UPDATE SET updated_at = NOW()
        RETURNING id
        `,
        [userId],
      );
      const cartId = cart.rows[0]?.id;
      if (!cartId) {
        throw new InternalServerErrorException('Failed to create or retrieve cart');
      }

      await client.query(
        `
        DELETE FROM new_cart_items
        WHERE new_cart_id = $1
          AND NOT (product_id = ANY($2::bigint[]))
        `,
        [cartId, ids],
      );

      await client.query(
        `
        INSERT INTO new_cart_items (new_cart_id, product_id, quantity)
        SELECT $1, t.product_id, t.quantity
        FROM unnest($2::bigint[], $3::int[]) AS t(product_id, quantity)
        ON CONFLICT (new_cart_id, product_id)
        DO UPDATE SET quantity = EXCLUDED.quantity, updated_at = NOW()
        `,
        [cartId, ids, qtys],
      );

      await client.query('COMMIT');

      let totalItemPrice = 0;
      const productData = products.map((p) => {
        const quantity = merged.get(Number(p.productId))!;
        const price = Math.round(Number(p.price) * USD_TO_NGN);
        totalItemPrice += price * quantity;
        return {
          id: p.productId, 
          name: p.name,
          price,
          image: p.image,
          quantity,
          in_stock: p.in_stock,
        };
      });

      return { totalItemPrice, productData };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => undefined);
      console.error('validating cart error:', err);
      if (err instanceof HttpException) throw err;
      throw new InternalServerErrorException('failed to validate cart');
    } finally {
      client.release();
    }
  }
}