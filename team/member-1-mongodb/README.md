# Member 1 — MongoDB and sample data

**Team member:** ____________________

## Assigned contribution

- MongoDB connection: [mongodb.ts](mongodb.ts)
- Demo records and seed command: [seed.ts](seed.ts)
- Database settings example: [.env.example](../../.env.example)
- Next.js connection entry point: [lib/mongodb.ts](../../lib/mongodb.ts)

## Explain it simply

“MongoDB stores our accounts and customers. The app reads the database address from a private environment file. We reuse one database connection instead of opening a new one for every request. The seed script adds example customers.”

## Be ready to point out

1. Where `MONGODB_URI` is read.
2. How `connectMongo()` opens and reuses the connection.
3. Which collection stores customers and which stores accounts.
4. How `npm run seed` adds sample data safely.
