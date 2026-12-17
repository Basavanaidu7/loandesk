# Member 5 — Screens and customer form

**Team member:** ____________________

## Assigned contribution

- Signed-in screen: [HomePage.tsx](HomePage.tsx), [Dashboard.tsx](Dashboard.tsx)
- Customer form: [CustomerModal.tsx](CustomerModal.tsx)
- Tables and report views: [DashboardPages.tsx](DashboardPages.tsx)
- Login and signup form: [AuthPanel.tsx](AuthPanel.tsx)
- Blue and black styles: [styles.css](styles.css)
- Next.js entry points: [page.tsx](../../app/page.tsx), [globals.css](../../app/globals.css)

## Explain it simply

“The screen collects customer details and sends them to our API. The dashboard reads the API response and shows the customers. After adding, editing, or deleting a record, it refreshes the list so the screen matches MongoDB.”

## Be ready to point out

1. How the Add customer button opens the form.
2. How the form sends a `POST` request.
3. How editing sends `PATCH` and deleting sends `DELETE`.
4. How the search and status filter work.
