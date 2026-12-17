// Next.js requires this entry point at the project root. The middleware code belongs to Member 3.
export { middleware } from "@/team/member-3-sessions/access-middleware";
export const config = { matcher: ["/api/customers/:path*"] };
