# Lendwise Loan Desk

A finance dashboard with MongoDB as its only backend service. MongoDB stores account credentials, customer records, and loan data.

## Set up

1. Copy `.env.example` to `.env.local` and add your MongoDB connection string.
2. Replace `SESSION_SECRET` with a random secret of at least 32 characters.
3. Install dependencies and start the dashboard:

   ```sh
   npm install
   npm run dev
   ```

4. Create an account from the sign-in page. Passwords are stored as scrypt hashes in the MongoDB `accounts` collection. Sign-in uses a signed, HTTP-only session cookie.
5. Add six fictional sample customers to MongoDB:

   ```sh
   npm run seed
   ```

The customer API provides list, create, read-one, update, and delete operations. Middleware validates the signed session cookie before `/api/customers` routes run; each handler also checks the session and scopes customer writes to that account. Do not commit `.env.local` or your MongoDB credentials.

See [BACKEND_GUIDE.md](./BACKEND_GUIDE.md) for the request flow, route list, file organization, and evaluation discussion points.
