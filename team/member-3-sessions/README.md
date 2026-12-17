# Member 3 — Sessions and route security

**Team member:** ____________________

## Assigned contribution

- Session functions: [Member 2's authentication.ts](../member-2-login/authentication.ts) (`setSession`, `readSession`, `requireUser`, `clearSession`)
- Request checkpoint implementation: [access-middleware.ts](access-middleware.ts)
- Current session and logout APIs: [current-session-route.ts](current-session-route.ts), [logout-route.ts](logout-route.ts)
- Next.js entry points: [root middleware](../../middleware.ts), [session route](../../app/api/auth/me/route.ts), [logout route](../../app/api/auth/logout/route.ts)

## Explain it simply

“After login, the server gives the browser a signed cookie. The cookie is HTTP-only, so page JavaScript cannot read it. Middleware checks the cookie before a customer API request is allowed through. The API checks it again before using the account ID.”

## Be ready to point out

1. Where the cookie is created and removed.
2. How the signature and expiry are checked.
3. Which API paths the middleware protects.
4. The difference between login (authentication) and permission to edit a customer's record (authorization).
