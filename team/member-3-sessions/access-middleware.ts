import { NextRequest, NextResponse } from "next/server";

const cookieName = "loandesk_session";

function decodeBase64Url(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
}

async function hasValidSession(token: string, secret: string) {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  try {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const signed = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
    const expected = new Uint8Array(signed);
    const actual = decodeBase64Url(signature);
    if (expected.length !== actual.length) return false;
    let difference = 0;
    for (let index = 0; index < expected.length; index++) difference |= expected[index] ^ actual[index];
    if (difference !== 0) return false;
    const session = JSON.parse(new TextDecoder().decode(decodeBase64Url(payload)));
    return typeof session.userId === "string" && typeof session.email === "string" && session.expiresAt > Date.now();
  } catch { return false; }
}

export async function middleware(request: NextRequest) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return NextResponse.json({ error: "Session security is not configured." }, { status: 503 });
  const token = request.cookies.get(cookieName)?.value;
  if (!token || !(await hasValidSession(token, secret))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.next();
}

export const config = { matcher: ["/api/customers/:path*"] };
