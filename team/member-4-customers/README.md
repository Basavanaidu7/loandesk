# Member 4 — Customer records

**Team member:** ____________________

## Assigned contribution

- List and create customers: [collection-route.ts](collection-route.ts)
- Read, update, and delete one customer: [item-route.ts](item-route.ts)
- Customer data fields: [customer-types.ts](customer-types.ts)
- Next.js route entry points: [customer list/create](../../app/api/customers/route.ts), [single-customer route](../../app/api/customers/%5BcustomerId%5D/route.ts)

## Explain it simply

“The customer API receives requests from the app and talks to MongoDB. Every new customer gets the signed-in account's ID. When somebody edits or deletes a customer, the database query checks both the customer ID and account ID. That prevents one account from changing another account's records.”

## Be ready to point out

1. `GET` lists customers belonging to the account.
2. `POST` validates fields and inserts a new customer.
3. `PATCH` changes only allowed fields on an owned record.
4. `DELETE` removes only an owned record.
5. Demo records are read-only examples.
