#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { Client } from 'pg';
import { fileURLToPath } from 'node:url';
import { env } from '../env';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// __dirname = apps/backend/src/db → repo root is four levels up
const MIGRATIONS_DIR = path.resolve(__dirname, '../../../../migrations');

async function ensureMigrationsTable(client: Client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      filename TEXT NOT NULL UNIQUE,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

async function appliedMigrations(client: Client): Promise<Set<string>> {
  const res = await client.query('SELECT filename FROM schema_migrations ORDER BY id');
  return new Set(res.rows.map((r) => r.filename));
}

function listMigrationFiles(dir: string, direction: 'up' | 'down') {
  if (!fs.existsSync(dir)) {
    throw new Error(`Migrations directory not found: ${dir}`);
  }
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(`.${direction}.sql`))
    .sort();
}

async function runUp() {
  const client = new Client({ connectionString: env.DATABASE_URL });
  await client.connect();
  try {
    await ensureMigrationsTable(client);
    const applied = await appliedMigrations(client);
    const files = listMigrationFiles(MIGRATIONS_DIR, 'up');
    for (const file of files) {
      if (applied.has(file)) continue;
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
      console.log(`Applying ${file}`);
      try {
        await client.query('BEGIN');
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations(filename) VALUES ($1)', [file]);
        await client.query('COMMIT');
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      }
    }
  } finally {
    await client.end();
  }
}

async function runDown() {
  const client = new Client({ connectionString: env.DATABASE_URL });
  await client.connect();
  try {
    await ensureMigrationsTable(client);
    const res = await client.query(
      'SELECT filename FROM schema_migrations ORDER BY id DESC LIMIT 1',
    );
    if (res.rowCount === 0) {
      console.log('No migrations to rollback');
      return;
    }
    const filename: string = res.rows[0].filename;
    const downFile = filename.replace('.up.sql', '.down.sql');
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, downFile), 'utf8');
    console.log(`Rolling back ${filename}`);
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('DELETE FROM schema_migrations WHERE filename = $1', [filename]);
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    }
  } finally {
    await client.end();
  }
}

const direction = (process.argv[2] as 'up' | 'down') ?? 'up';
if (direction === 'up') runUp().catch((e) => (console.error(e), process.exit(1)));
else runDown().catch((e) => (console.error(e), process.exit(1)));


