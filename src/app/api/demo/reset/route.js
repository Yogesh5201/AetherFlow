import { NextResponse } from "next/server";
import prisma from "@/lib/db.js";
import { resetDemoWorkspace } from "@/lib/demo/reset.js";

export async function POST() {
  try {
    const result = await resetDemoWorkspace(prisma);
    return NextResponse.json({
      success: true,
      message: "AetherFlow Demo Workspace restored to pristine state.",
      details: result,
    });
  } catch (error) {
    console.error("Demo reset error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to reset demo workspace" },
      { status: 500 }
    );
  }
}
