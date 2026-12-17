# Backend code map

## Request flow

1. The browser sends sign-up or login credentials to `/api/auth/signup` or `/api/auth/login`.
2. `team/member-2-login/authentication.ts` normalizes the email and checks MongoDB's `accounts` collection. New passwords are hashed with Node's built-in scrypt using a random salt; the plain password is never stored.
3. On successful authentication, the server signs a short JSON session with `SESSION_SECRET` and sets it as an HTTP-only, SameSite=Lax cookie. The cookie expires after seven days.
4. `team/member-3-sessions/access-middleware.ts` verifies the cookie's HMAC signature and expiry before requests reach `/api/customers`. The customer handlers verify it again and use its user ID in every database query.
5. `team/member-1-mongodb/mongodb.ts` reads the connection URI from the server-only `MONGODB_URI`, reuses a MongoDB client, and selects the configured database and collection.

## Customer API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/customers` | List the signed-in account's customers and read-only demo records |
| POST | `/api/customers` | Validate and create a customer owned by the signed-in account |
| GET | `/api/customers/:customerId` | Read an owned customer or a demo record |
| PATCH | `/api/customers/:customerId` | Validate and update editable fields on an owned customer |
| DELETE | `/api/customers/:customerId` | Delete an owned customer |

Customer updates and deletes filter by both the customer ID and the authenticated account ID. Demo records are marked `isSample` by `scripts/seed.ts`; they can be viewed by signed-in accounts but are not editable or deletable through the API.

## File organization

- `team/member-1-mongodb/mongodb.ts` owns connection reuse and collection access. `lib/mongodb.ts` is the small Next.js import adapter.
- `team/member-2-login/authentication.ts` owns password hashing, account lookup, and session helpers. Its route files implement signup and login.
- `team/member-3-sessions/access-middleware.ts` checks signed sessions. Root `middleware.ts` is the Next.js entry point.
- `team/member-4-customers/` implements customer CRUD and authorization checks.
- `team/member-1-mongodb/seed.ts` inserts fictional demonstration customers into MongoDB. `scripts/seed.ts` preserves the `npm run seed` command.
- `team/member-5-frontend/` contains the screens, customer form, and styles. `app/page.tsx` and `app/globals.css` are Next.js entry points.
- `.env.example` documents the server-side configuration. Copy it to `.env.local`; never commit actual credentials.

## Configuration

Create a MongoDB Atlas project and database user, allow the app's IP address in Network Access, and copy the application connection string to `MONGODB_URI`. Set `MONGODB_DB` to the database name. Set `SESSION_SECRET` to a random value of at least 32 characters. Keep both values on the server and out of source control.

## Explaining your contribution

Use this code map to study the implementation, then describe the work you personally understand and can explain. Be ready to walk through a request from the route, through middleware and session verification, to the MongoDB query. Do not claim work you did not personally do.
