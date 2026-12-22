import {
  Injectable,
  Inject,
  InternalServerErrorException,
} from '@nestjs/common';
import { Pool } from 'pg';

type SearchResultProps = {
  id: number;
  legacy_product_id: number;
  name: string;
  slug: string;
  price: number;
  cat_name: string | null;
  url: string | null;
  total_count: string;
};

const PAGE_SIZE = 20;

@Injectable()
export class GlobalItemSearchService {
  constructor(@Inject('PG_POOL') private readonly db: Pool) {}

  async searchResults(body: { searchQuery: string; offset?: number }) {
    const words = (body.searchQuery ?? '')
      .trim()
      .slice(0, 100)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 6)
      .map((w) => `%${w.replace(/[\\%_]/g, '\\$&')}%`);

    if (words.length === 0) return { searchProducts: [] };

    const offset = Math.max(0, Math.floor(Number(body.offset) || 0));

    try {
      const query = `
      SELECT
        p.id,
        p.legacy_product_id,
        p.name,
        p.slug,
        p.price,
        c.slug AS cat_name,
        img.url,
        COUNT(*) OVER() AS total_count
      FROM new_products p
      LEFT JOIN new_categories c ON c.id = p.category_id
      LEFT JOIN LATERAL (
        SELECT url FROM new_images WHERE product_id = p.id LIMIT 1
      ) img ON true
      WHERE (p.name || ' ' || COALESCE(p.description, '')) ILIKE ALL ($1::text[])
      ORDER BY (p.name ILIKE ALL ($1::text[])) DESC, p.name ASC
      LIMIT $2 OFFSET $3;
    `;

      const result = await this.db.query<SearchResultProps>(query, [
        words,
        PAGE_SIZE,
        offset,
      ]);

      return { searchProducts: result.rows };
    } catch (err) {
      console.error('search results error:', err);
      throw new InternalServerErrorException('could not search');
    }
  }
}
