import type { Kysely, Transaction } from 'kysely';
import type { DB } from '@shared/db.types';

export type DBX = Kysely<DB> | Transaction<DB>;

