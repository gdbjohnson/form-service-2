import { Kysely, PostgresDialect } from 'kysely';
import pg from 'pg';
import type { DB } from '@packages/shared';
import { env } from '../env';

const { Pool } = pg;

export const db = new Kysely<DB>({
  dialect: new PostgresDialect({
    pool: new Pool({ connectionString: env.DATABASE_URL }) as unknown as any,
  }),
});

