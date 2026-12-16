import { NextResponse } from "next/server";
import prisma from "@/lib/db.js";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      service: "aetherflow-backend",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json(
      {
        status: "error",
        service: "aetherflow-backend",
        database: "disconnected",
        error: error.message,
      },
      { status: 503 }
    );
  }
}
