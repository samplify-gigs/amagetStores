import {
  Injectable,
  Inject,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { Pool } from 'pg';

type NewProduct = {
  id: number;
  name: string;
  price: number;
  legacy_product_id: number;
  slug: string;
  category_id: number;
};

const CATEGORY = {
  laptops: 2,
  desktops: 3,
  lifestyle: 6,
  tablets: 1,
  accessories: 6,
};

const SECTIONS: { section: string; categoryIds: number[] | null }[] = [
  { section: 'hot-sales', categoryIds: null },
  { section: 'upgrade-Pc', categoryIds: [CATEGORY.laptops, CATEGORY.desktops] },
  { section: 'bnpl', categoryIds: null },
  { section: 'lifestyle', categoryIds: [CATEGORY.lifestyle] },
  {
    section: 'students',
    categoryIds: [CATEGORY.tablets, CATEGORY.laptops, CATEGORY.accessories],
  },
  // No gaming products yet, so PCs for now. Swap in the gaming category later.
  { section: 'gaming', categoryIds: [CATEGORY.laptops, CATEGORY.desktops] },
  { section: 'office', categoryIds: [CATEGORY.laptops, CATEGORY.desktops] },
  {
    section: 'recommendations',
    categoryIds: [CATEGORY.tablets, CATEGORY.accessories],
  },
];

const ANY_PRODUCTS = `
  select id, name, price, legacy_product_id, category_id, slug
  from new_products
  order by random() limit 8`;

const MIXED_PRODUCTS = `
  select id, name, price, legacy_product_id, category_id, slug
  from (
    select id, name, price, legacy_product_id, category_id, slug,
           row_number() over (partition by category_id order by random()) as rn
    from new_products
    where category_id = any($1::bigint[])
  ) t
  order by rn, random()
  limit 8`;

@Injectable()
export class NodeCronService {
  private readonly logger = new Logger(NodeCronService.name);

  constructor(@Inject('PG_POOL') private readonly db: Pool) {}

  async onModuleInit() {
    this.logger.log('cron is running right away');
    try {
      await this.dailyHomeProducts();
    } catch (err) {
      this.logger.error('startup hotsales run failed', err);
    }
  }

  @Cron('0 0 * * *')
  async dailyHomeProducts() {
    const client = await this.db.connect();

    try {
      this.logger.log('fetching 8 hotsales products for the day');

      // 1. Pick products for every section
      const picked: { section: string; rows: NewProduct[] }[] = [];
      for (const { section, categoryIds } of SECTIONS) {
        const { rows } = categoryIds
          ? await client.query<NewProduct>(MIXED_PRODUCTS, [categoryIds])
          : await client.query<NewProduct>(ANY_PRODUCTS);
        picked.push({ section, rows });
      }

      // 2. Replace the saved rows in one transaction
      await client.query('BEGIN');
      await client.query('DELETE FROM new_daily_products');

      const insertQuery = `insert into new_daily_products
      (id, name, price, legacy_product_id, category_id, slug, slot, section)
      values ($1, $2, $3, $4, $5, $6, $7, $8)`;

      for (const { section, rows } of picked) {
        for (let i = 0; i < rows.length; i++) {
          const p = rows[i];
          await client.query(insertQuery, [
            p.id,
            p.name,
            p.price,
            p.legacy_product_id,
            p.category_id,
            p.slug,
            i + 1,
            section,
          ]);
        }
      }

      await client.query('COMMIT');
      this.logger.log('daily products successfully updated');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      this.logger.error('could not refresh daily products', err);
      throw new InternalServerErrorException('could not fetch daily products');
    } finally {
      client.release();
    }
  }

  private async getSection(section: string) {
    const { rows } = await this.db.query<NewProduct>(
      `select d.id, d.price, d.name, d.legacy_product_id, d.category_id, d.slug,
            c.slug as categ_name, img.url
     from new_daily_products d
     left join new_categories c on d.category_id = c.id
     left join lateral (
       select url from new_images where product_id = d.id order by id limit 1
     ) img on true
     where d.section = $1
     order by d.slot
     limit 8`,
      [section],
    );
    return rows;
  }

  async getHomeProducts() {
    try {
      const { rows } = await this.db.query(
        `select d.section, d.id, d.price, d.name, d.legacy_product_id,
              d.category_id, d.slug, c.slug as categ_name, img.url
       from new_daily_products d
       left join new_categories c on d.category_id = c.id
       left join lateral (
         select url from new_images where product_id = d.id order by id limit 1
       ) img on true
       order by d.section, d.slot`,
      );

      const bySection = (name: string) =>
        rows.filter((r) => r.section === name);

      return {
        hotsales: bySection('hot-sales'),
        upgradepc: bySection('upgrade-Pc'),
        bnpl: bySection('bnpl'),
        lifestyle: bySection('lifestyle'),
        students: bySection('students'),
        gaming: bySection('gaming'),
        office: bySection('office'),
        recommendations: bySection('recommendations'),
      };
    } catch (err) {
      console.error('home products err:', err);
      throw new InternalServerErrorException('could not fetch home products');
    }
  }
}
