## Dynamic Forms Monorepo (POC)

Monorepo with pnpm workspaces: Node/Express backend, React/Vite frontend, shared Zod schemas and utilities. Uses PostgreSQL, Kysely, and direct SQL migrations.

### Quickstart

1. Install pnpm and dependencies:

```bash
corepack enable
pnpm i
```

2. Start Postgres:

```bash
docker compose up -d
```

3. Configure env (defaults provided):

Copy `apps/backend/.env.example` to `apps/backend/.env` and `apps/frontend/.env.example` to `apps/frontend/.env`.

4. Run migrations and seeds:

```bash
pnpm db:migrate
pnpm db:seed
```

5. Dev servers:

```bash
pnpm dev
```

Backend: http://localhost:4000  |  Frontend: http://localhost:5173

### Workspaces

- `apps/backend` — Express API, Kysely repositories, migration runner
- `apps/frontend` — Vite React app
- `packages/shared` — shared types, Zod schemas, helpers
- `migrations/` — plain SQL files (up/down)

### Useful scripts

- `pnpm db:migrate` — apply SQL migrations
- `pnpm db:rollback` — rollback last migration
- `pnpm db:seed` — seed sample data
- `pnpm db:codegen` — generate Kysely DB types into `packages/shared/src/db.types.ts`

See each app/package README for details.

