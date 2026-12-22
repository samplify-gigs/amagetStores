import {
  Body,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { Pool } from 'pg';
import { ProductsPagesDto } from 'src/DTOs/ProductsPage/productsPage';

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

type RelatedProductProps = {
  id: number;
  name: string;
  price: number;
  legacy_product_id: number;
  slug: string;
  cat_name: string | null;
  url: string | null;
};

@Injectable()
export class ProductsService {
  constructor(@Inject('PG_POOL') private readonly db: Pool) {}

  async fetchProductDetails(@Body() body: ProductsPagesDto) {
    const { legacyProductId } = body;

    try {
      const query = `SELECT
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
WHERE p.legacy_product_id = $1
GROUP BY
    p.id,
    p.legacy_product_id,
    p.name,
    p.slug,
    p.description,
    p.price,
    p.category_id,
    c.slug,
    p.in_stock;
 

      `;

      const res = await this.db.query<ProductProps>(query, [legacyProductId]);

      return res.rows;
    } catch (err) {
      console.error('product page details error:', err);
      throw new InternalServerErrorException('failed to fetch Products err');
    }
  }

  async fetchRelatedProducts(body: ProductsPagesDto) {
    const { legacyProductId } = body;

    try {
      // Relevance = same category + shares the brand / series / model words
      // (first 3 words of the current name). Ranked by how well the names match,
      // then by how close the price is. Uses only existing columns.
      const query = `
      WITH cur AS (
        SELECT id, name, category_id, price
        FROM new_products
        WHERE legacy_product_id = $1
      ),
      q AS (
        SELECT cur.id AS cur_id,
               cur.category_id,
               cur.price AS cur_price,
               websearch_to_tsquery(
                 'simple',
                 array_to_string((string_to_array(trim(cur.name), ' '))[1:3], ' or ')
               ) AS tsq
        FROM cur
      ),
      candidates AS (
        SELECT p.id,
               p.name,
               p.price,
               p.legacy_product_id,
               p.slug,
               c.slug AS cat_name,
               img.url,
               ts_rank(to_tsvector('simple', p.name), q.tsq) AS rank,
               abs(p.price - q.cur_price) AS price_gap,
               row_number() OVER (PARTITION BY p.name ORDER BY p.id) AS rn
        FROM q
        JOIN new_products p
          ON p.category_id = q.category_id
         AND p.id <> q.cur_id
         AND to_tsvector('simple', p.name) @@ q.tsq
        LEFT JOIN new_categories c ON c.id = p.category_id
        LEFT JOIN LATERAL (
          SELECT url FROM new_images WHERE product_id = p.id LIMIT 1
        ) img ON true
      )
      SELECT id, name, price, legacy_product_id, slug, cat_name, url
      FROM candidates
      WHERE rn = 1
      ORDER BY rank DESC, price_gap ASC
      LIMIT 8;
    `;

      const res = await this.db.query<RelatedProductProps>(query, [
        legacyProductId,
      ]);

      return res.rows; // [] when nothing matches (or the product doesn't exist)
    } catch (err) {
      console.error('related products error:', err);
      throw new InternalServerErrorException(
        'failed to fetch related products',
      );
    }
  }
}
