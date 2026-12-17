import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try { return NextResponse.json({ user: readSession(request) }); }
  catch { return NextResponse.json({ user: null }); }
}
