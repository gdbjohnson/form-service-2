import type { Kysely, Transaction } from 'kysely';
import type { DB } from '@packages/shared';

export type DBX = Kysely<DB> | Transaction<DB>;
