# Member 2 — Signup and login

**Team member:** ____________________

## Assigned contribution

- Password and account functions: [authentication.ts](authentication.ts) (`passwordHash`, `createAccount`, `verifyCredentials`)
- Signup API implementation: [signup-route.ts](signup-route.ts)
- Login API implementation: [login-route.ts](login-route.ts)
- Login and signup screen: [Member 5's AuthPanel.tsx](../member-5-frontend/AuthPanel.tsx)
- Next.js API entry points: [signup route](../../app/api/auth/signup/route.ts), [login route](../../app/api/auth/login/route.ts)

## Explain it simply

“When somebody signs up, we create a random salt and hash their password with Node's scrypt function. We save the hash and salt in MongoDB, never the original password. At login, we hash the entered password again and compare the result.”

## Be ready to point out

1. How signup checks the email and password.
2. How the salt and hash are saved.
3. How login compares the new hash with the saved hash.
4. Why the original password is not stored.
