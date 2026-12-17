
import { NextResponse } from "next/server";
import { checkMongoConnection } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await checkMongoConnection();

    return NextResponse.json(result, {
      status: result.success ? 200 : 503
    });
  } catch (error: any) {
    console.error("DB HEALTH ROUTE ERROR:", error);

    return NextResponse.json({
      success: false,
      errorName: error?.name,
      errorCode: error?.code,
      errorMessage: error?.message
    }, { status: 503 });
  }
}
