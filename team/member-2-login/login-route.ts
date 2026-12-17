import { NextRequest, NextResponse } from "next/server";
import { setSession, verifyCredentials } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    if (typeof email !== "string" || typeof password !== "string") return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    const user = await verifyCredentials(email, password);
    const response = NextResponse.json({ user });
    setSession(response, user.id, user.email);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to sign in.";
    const status = message === "Email or password is incorrect." ? 401 : message.startsWith("Set ") || message.includes("MONGODB_URI") ? 503 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
