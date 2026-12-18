import {
  Injectable,
  Inject,
  InternalServerErrorException,
} from '@nestjs/common';
import { Pool } from 'pg';

type ProductProps = {
  id: number;
  legacy_product_id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  category_id: number;
  cat_name: string | null;
  in_stock: boolean;
  images: string[];
};

@Injectable()
export class GlobalItemSearchService {
  constructor(@Inject('PG_POOL') private readonly db: Pool) {}
  async searchDb(body: { searchQuery: string }) {
    const { searchQuery } = body;

    try {
      const query = `
      SELECT
        p.id,
        p.legacy_product_id,
        p.name,
        p.slug,
        p.description,
        p.price,
        p.category_id,
        c.slug AS cat_name,
        p.in_stock,
        COALESCE(
          array_agg(i.url) FILTER (WHERE i.url IS NOT NULL),
          '{}'
        ) AS images

      FROM new_products p

      LEFT JOIN new_images i
        ON i.product_id = p.id

      LEFT JOIN new_categories c
        ON c.id = p.category_id

      WHERE
        p.name ILIKE $1
        OR p.description ILIKE $1

      GROUP BY
        p.id,
        p.legacy_product_id,
        p.name,
        p.slug,
        p.description,
        p.price,
        p.category_id,
        c.slug,
        p.in_stock

      LIMIT 10;
    `;

      const result = await this.db.query<ProductProps>(query, [
        `%${searchQuery}%`,
      ]);

      return result.rows;
    } catch (err) {
      console.error('searching product error:', err);
      throw new InternalServerErrorException('could not search');
    }
  }
}
