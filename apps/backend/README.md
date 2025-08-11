## Backend (Express + Kysely)

Run in dev:

```bash
pnpm --filter @apps/backend dev
```

Env: copy `.env.example` to `.env`. Migrations live at repo root in `migrations/`.

Scripts:

- `db:migrate`, `db:rollback`, `db:seed`, `db:codegen`

