import { NextRequest, NextResponse } from "next/server";
import { createAccount, setSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    if (typeof email !== "string" || typeof password !== "string") return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    const user = await createAccount(email, password);
    const response = NextResponse.json({ user });
    setSession(response, user.id, user.email);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create account.";
    return NextResponse.json({ error: message }, { status: message.startsWith("Set ") || message.includes("MONGODB_URI") ? 503 : 400 });
  }
}
