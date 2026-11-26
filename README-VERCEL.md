# NSUK HostelHub — Vercel + independent MySQL backend

This deployment uses the existing Next.js website with same-origin Next Route Handlers and Server Actions. It does **not** use Vite or the former Figma-managed Payload data for student accounts and hostel complaints. The new SQL schema is in `migrations/001_create_hostelhub.sql`.

## Local database setup

1. Create a MySQL 8 database/user with permission to create tables (or run the migration with a database administrator).
2. Copy `.env.example` to `.env.local` and enter the server-side MySQL host, port, user, password, and database name. Do not use any `NEXT_PUBLIC_` or `VITE_` prefix for secrets.
3. Run `mysql -h "$DB_HOST" -P "${DB_PORT:-3306}" -u "$DB_USER" -p < migrations/001_create_hostelhub.sql` from a shell with those variables exported, or import the migration with MySQL Workbench.
4. Install a TypeScript runner for the staff provisioning script if needed (`pnpm add -D tsx`), set `STAFF_SETUP_SECRET`, then provision an initial staff account using the command in the section below.
5. Run `pnpm dev` and verify `http://localhost:3000/api/health` reports `{ "status": "ok", "database": "connected" }`.

The migration creates the schema if it does not exist and uses `CREATE TABLE IF NOT EXISTS` plus a migration ledger. It does not erase existing records.

## Vercel deployment

1. Push the project to a Git provider and import it into Vercel. Framework preset: **Next.js**. The build command is `pnpm build`.
2. In Vercel Project → Settings → Environment Variables, add `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `DB_SSL=true` for Development/Preview/Production as appropriate. Add `STAFF_SETUP_SECRET` only to an authorized maintenance environment used for account setup.
3. Allow the Vercel production and preview outbound connections at the MySQL provider firewall. Use the provider's TLS hostname and CA-compatible SSL configuration. Do not expose MySQL to arbitrary public clients.
4. Deploy, then check `/api/health`. It reports missing server environment variable names, missing schema tables, or database connectivity failures without returning secret values.
5. Run the SQL migration against the hosted database from an authorized workstation or provider SQL console, then redeploy if needed.

## Create authorized staff

Never add a public staff registration route. Use an authorized private workstation with the `DB_*` settings and `STAFF_SETUP_SECRET` configured. Run:

`pnpm exec tsx api/scripts/create-staff.ts "Hostel Manager" manager@example.edu "Use-a-long-unique-password" "$STAFF_SETUP_SECRET"`

This creates a bcrypt-hashed, active `staff` record and refuses to overwrite an existing email. Use a unique password; never commit it or put it in Vercel client-visible settings. Staff sign in at `/staff/login`.

## API endpoints

- `POST /api/auth/register` — student signup
- `POST /api/auth/login` — role-specific student/staff login (`portal: "staff"` for staff)
- `GET /api/auth/me` — current SQL-backed session
- `POST /api/auth/logout` — revoke current session
- `GET|POST /api/student/complaints` — own complaints / submit complaint
- `GET|PATCH /api/staff/complaints` — staff-only complaint list/filter and transactional response/status update (`?id=...` for PATCH)
- `GET /api/health` — database reachability check

Sessions are opaque random tokens; only SHA-256 token hashes are persisted in the sessions table. Cookies are HttpOnly, SameSite=Lax, and Secure in production. All SQL values are parameterized.

## Current limitations / required follow-through

This source project was originally a Next.js + Payload + Figma Make app, not Vite. Existing accommodation, Payload Admin, globals, and other administrative workflows are outside the SQL complaint schema. Payload-specific frontend routes and config are still present, so the complete Payload-to-MySQL removal has not yet been finished; do not treat the hosted app as fully deployed until that cleanup is implemented and the build succeeds without Figma environment variables. Database connectivity also cannot be confirmed until a real MySQL provider and credentials have been configured. Never create dummy secrets to make builds pass.
