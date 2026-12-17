import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lendwise — Loan Desk",
  description: "A clearer view of your lending portfolio.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
