import { NextResponse } from "next/server";
import { cancelExecution } from "@/lib/workflow/executor.js";

export async function POST(request, { params }) {
  try {
    const { id } = params;
    let reason = "Execution stopped by operator request.";

    try {
      const body = await request.json();
      if (body?.reason) {
        reason = body.reason;
      }
    } catch {
      // Reason payload is optional
    }

    const result = await cancelExecution(id, reason);

    if (!result.success && result.status !== "CANCEL_REQUESTED" && result.status !== "CANCELLED") {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Cancel Execution API Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to cancel execution" },
      { status: 500 }
    );
  }
}
