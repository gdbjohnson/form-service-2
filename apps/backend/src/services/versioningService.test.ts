import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Kysely, PostgresDialect, sql } from 'kysely';
import pg from 'pg';
import { VersioningService } from './versioningService';
import type { DB } from '@shared/db.types';

const { Pool } = pg as any;

let db: Kysely<DB>;

describe('VersioningService', () => {
  beforeAll(async () => {
    const connectionString = process.env.DATABASE_URL || 'postgres://app:app@localhost:5432/forms';
    db = new Kysely<DB>({ dialect: new PostgresDialect({ pool: new Pool({ connectionString }) }) });
    // ensure schema exists via migrations is assumed; test is light
    await sql`SELECT 1`.execute(db);
  });

  afterAll(async () => {
    await db?.destroy();
  });

  it('creates initial form and new version', async () => {
    const svc = new VersioningService(db);
    const { form, version } = await svc.createInitialForm({
      name: 'Test',
      description: null,
      fields: [
        { field_key: 'a', type: 'text', label: 'A', required: true, order: 0, config: {} },
      ],
    });
    expect(form.id).toBeTruthy();
    expect(version.version).toBe(1);

    const v2 = await svc.createNewVersion({
      formId: form.id,
      fields: [
        { field_key: 'a', type: 'text', label: 'A2', required: true, order: 0, config: {} },
        { field_key: 'b', type: 'number', label: 'B', required: false, order: 1, config: {} },
      ],
    });
    expect(v2.version).toBe(2);
  });
});

