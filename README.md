# NSUK Hostel Management System

Operational accommodation and complaint management for Nasarawa State University, Keffi.

## Architecture

- Next.js 16 and React 19
- Payload 4 for app authentication, REST APIs, durable records, access control, uploads, and administration
- Figma Cloud managed database and file storage
- Tailwind CSS 4

This Make project uses the platform-managed Payload backend rather than a separately hosted Express/MySQL service. Database credentials, adapters, DDL, and migrations are intentionally managed by Figma Cloud and are not stored in this repository.

## Implemented workflows

- Student email/password registration, sign-in, sign-out, profile, and protected session
- All official academic levels accepted during registration
- Live hostel option listing and accommodation application submission
- Application references and status tracking
- Hostel, room, bed-space, and allocation records
- Unique bed/session allocation keys to prevent duplicate allocation
- Complaint categories, complaint references, urgent priority, staff routing, status updates, public responses, and private notes
- Separate student, hostel staff, administrator, and Payload CMS identities
- Hostel-scoped complaint access for staff
- Administrator operational summary and secured Payload management console
- In-app notification records and append-only audit records
- Responsive public, student, staff, and administrator interfaces

## Local commands

Inside Figma Make, the development server and backend environment are started automatically.

```bash
pnpm install
pnpm exec tsc --noEmit
figma make verify-deploy
```

Do not start a second development server in Make. Outside the managed Make environment, the required Figma/Payload backend variables are not available.

## Initial administration

1. Open `/admin` and authenticate through the Figma-managed Payload administrator flow.
2. Create verified hostel records, then rooms and bed spaces.
3. Create complaint categories approved by the university.
4. In **Users**, create staff accounts with the `staff` role and assign only their authorised hostels.
5. Create application administrator accounts with the `administrator` role. Do not reuse public student accounts.
6. Review student accounts and change `accountStatus` only after the university’s verification process has actually completed.

The public registration action always creates a student account. Role and account-status fields are protected from public self-assignment.

## API

Payload exposes REST endpoints below `/api`:

- `/api/users`
- `/api/hostels`
- `/api/rooms`
- `/api/bed-spaces`
- `/api/bed-allocations`
- `/api/accommodation-applications`
- `/api/complaint-categories`
- `/api/complaints`
- `/api/complaint-updates`
- `/api/notifications`
- `/api/audit-logs`

Collection access rules enforce ownership and role permissions. Application code uses Payload Local API calls with `overrideAccess: false` and the authenticated app user.

## Production deployment

1. Enter verified hostels, rooms, beds, categories, and authorised staff records.
2. Run `pnpm exec tsc --noEmit`.
3. Run `figma make verify-deploy` and confirm all requested routes appear in the route table.
4. Use **Publish** in Figma Make.
5. Verify student registration and login, one accommodation application, one complaint, a staff response, and an administrator allocation in the published environment.
6. Keep HTTPS enabled and restrict Figma/Payload administrator access to authorised personnel.

The landing and hostel-information routes are static. Authentication and operational routes are request-time rendered so later database changes appear on the next request.

## Backup and recovery

Database and upload backup/restore are provided by the Figma-managed Payload environment. Do not attempt MySQL Workbench exports or add database adapters to this project. Coordinate retention, export, and restoration with the Figma Cloud workspace administrator.

## Current limitations

- Password recovery remains an administrator-assisted verified process until an approved email provider is configured.
- Email and SMS notifications are not sent; the data model supports in-application notifications only.
- Complaint attachment upload UI is not yet enabled.
- No university student-record integration is configured; account verification must be performed by an authorised administrator.
- Full browser automation for authenticated role workflows requires provisioned test accounts and verified hostel records.
