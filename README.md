# NSUK HostelHub

NSUK HostelHub is a Next.js 16 and React 19 student portal for account access
and hostel complaint reporting, with a staff portal for reviewing and updating
complaints. Student accounts, sessions, and complaints are stored in MySQL.

## Run locally

1. Create a development MySQL database and copy `.env.example` to `.env.local`.
2. Set the database values in `.env.local` and apply
   `migrations/001_create_hostelhub.sql` to that database.
3. Install dependencies with `pnpm install` and start the app with `pnpm dev`.
4. Check `http://localhost:3000/api/health` for database status.

Use `pnpm create:staff "Hostel Manager" manager@example.edu` from a trusted
terminal to create the first staff account. The command prompts for its setup
secret and staff password without displaying them.

## Deploy

See [README-VERCEL.md](README-VERCEL.md) for hosted MySQL setup, Vercel
environment variables, schema migration, and production verification. Vercel
hosts the Next.js application; MySQL must be provisioned separately.

## API routes

- `POST /api/auth/register` — student registration
- `POST /api/auth/login` — student or staff login
- `GET /api/auth/me` — current session
- `POST /api/auth/logout` — end the current session
- `GET|POST /api/student/complaints` — list the student's complaints or submit one
- `GET|PATCH /api/staff/complaints` — staff complaint queue and updates
- `GET /api/health` — database and schema status

## Current scope

The active SQL schema covers users, sessions, complaints, and complaint
updates. The earlier Payload accommodation allocation and administrator
workflows are not included in this deployment. Password recovery and external
email/SMS notifications are not configured.
