import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { accountCollection } from "@/lib/mongodb";

const scrypt = promisify(scryptCallback);
const cookieName = "loandesk_session";
const sessionLifetime = 1000 * 60 * 60 * 24 * 7;

function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("Set SESSION_SECRET to a random value of at least 32 characters.");
  return secret;
}

async function passwordHash(password: string, salt = randomBytes(16).toString("hex")) {
  const derived = await scrypt(password, salt, 64) as Buffer;
  return { salt, hash: derived.toString("hex") };
}

export async function createAccount(emailValue: string, password: string) {
  const email = emailValue.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("Enter a valid email address.");
  if (password.length < 8) throw new Error("Use a password with at least 8 characters.");
  const accounts = await accountCollection();
  const existing = await accounts.findOne({ email });
  if (existing) throw new Error("An account with this email already exists.");
  const credentials = await passwordHash(password);
  try {
    const result = await accounts.insertOne({ email, ...credentials, createdAt: new Date() });
    return { id: result.insertedId.toString(), email };
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) throw new Error("An account with this email already exists.");
    throw error;
  }
}

export async function verifyCredentials(emailValue: string, password: string) {
  const email = emailValue.trim().toLowerCase();
  const account = await (await accountCollection()).findOne<{ _id: ObjectId; email: string; salt: string; hash: string }>({ email });
  if (!account) throw new Error("Email or password is incorrect.");
  const { hash } = await passwordHash(password, account.salt);
  const supplied = Buffer.from(hash, "hex");
  const stored = Buffer.from(account.hash, "hex");
  if (supplied.length !== stored.length || !timingSafeEqual(supplied, stored)) throw new Error("Email or password is incorrect.");
  return { id: account._id.toString(), email: account.email };
}

export function setSession(response: NextResponse, userId: string, email: string) {
  const expiresAt = Date.now() + sessionLifetime;
  const payload = Buffer.from(JSON.stringify({ userId, email, expiresAt })).toString("base64url");
  const signature = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  response.cookies.set(cookieName, `${payload}.${signature}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: sessionLifetime / 1000,
  });
}

export function clearSession(response: NextResponse) {
  response.cookies.set(cookieName, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}

export function readSession(request: NextRequest): { userId: string; email: string } | null {
  const value = request.cookies.get(cookieName)?.value;
  if (!value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  const expected = createHmac("sha256", sessionSecret()).update(payload).digest();
  const actual = Buffer.from(signature, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof session.userId !== "string" || typeof session.email !== "string" || session.expiresAt <= Date.now()) return null;
    return { userId: session.userId, email: session.email };
  } catch { return null; }
}

export function requireUser(request: NextRequest) {
  const user = readSession(request);
  if (!user) throw new Error("Unauthorized");
  return user;
}
