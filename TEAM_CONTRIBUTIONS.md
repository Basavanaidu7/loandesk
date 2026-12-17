# Suggested contribution split for five members

Put each teammate's real name next to their part. This is a learning guide: each member should read and be able to explain their assigned files before presenting.

Each member now has a separate folder containing their implementation code and a short explanation:

- [Member 1 — MongoDB](team/member-1-mongodb/README.md)
- [Member 2 — Login](team/member-2-login/README.md)
- [Member 3 — Sessions](team/member-3-sessions/README.md)
- [Member 4 — Customers](team/member-4-customers/README.md)
- [Member 5 — Frontend](team/member-5-frontend/README.md)

The implementation code is in the team folders. Small entry-point files remain in Next.js's required locations (`app`, `lib`, and the project root) and re-export the matching member's code. This keeps one source of truth while Next.js can still find each page, API route, and middleware.

| Member | Main part | Files to explain | Simple explanation |
| --- | --- | --- | --- |
| Member 1 | MongoDB connection | `team/member-1-mongodb/`, `.env.example` | The app reads the database address from a private environment file, connects once, and reuses the connection. |
| Member 2 | Signup and login | `team/member-2-login/` | Signup hashes the password before saving it. Login hashes the entered password the same way and compares the result. |
| Member 3 | Sessions and route protection | `team/member-3-sessions/`, `middleware.ts` | Login creates a signed, HTTP-only cookie. Middleware checks the cookie before customer routes can run. |
| Member 4 | Customer database actions | `team/member-4-customers/` | The API adds, reads, edits, and deletes customer records. It checks the signed-in account ID before changing a record. |
| Member 5 | Screens and customer form | `team/member-5-frontend/` | The screens call the API, show the returned customers, and let the user add or edit a record. |

## Five-minute walkthrough

1. Start at the form in `CustomerModal.tsx`. It sends the customer fields to `/api/customers`.
2. `middleware.ts` checks the session cookie before that request reaches the route.
3. `lib/auth.ts` verifies the session and gives the route the account ID.
4. `app/api/customers/route.ts` adds that account ID to the new record and saves it through `lib/mongodb.ts`.
5. `Dashboard.tsx` reloads the list, so the new customer appears on screen.

For editing or deleting, the API also checks the account ID. This stops one account from changing another account's customer. Demo records are read-only examples.

## Explain these words simply

- **MongoDB connection:** the app's link to its database.
- **Environment variable:** a private setting kept outside the source code, such as the database address.
- **Password hash:** a one-way result made from a password. The app saves the result, not the original password.
- **Session cookie:** a small signed ticket in the browser that tells the server the user has logged in.
- **Middleware:** a checkpoint that checks the ticket before a protected request continues.
- **Authorization:** checking that the signed-in account owns the customer record it wants to change.

Only describe work you personally completed and understand. Adjust the member names and responsibilities to match what the team actually did.
