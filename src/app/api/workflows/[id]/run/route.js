import { NextResponse } from "next/server";
import prisma from "@/lib/db.js";
import { executeWorkflow } from "@/lib/workflow/executor.js";

export async function POST(request, { params }) {
  try {
    const { id } = params;
    const url = new URL(request.url);
    const modeParam = url.searchParams.get("mode");

    // Protect against duplicate submissions / concurrent overlapping runs
    const recentRunning = await prisma.execution.findFirst({
      where: {
        workflowId: id,
        status: "RUNNING",
        startedAt: {
          gte: new Date(Date.now() - 2000), // Within last 2 seconds
        },
      },
    });

    if (recentRunning) {
      return NextResponse.json(
        {
          error: "Execution already in progress. Duplicate execution prevented.",
          executionId: recentRunning.id,
        },
        { status: 409 }
      );
    }

    let initialPayload = {};
    let isSimulation = modeParam === "simulation";

    try {
      const body = await request.json();
      if (body) {
        if (body.payload) initialPayload = body.payload;
        if (body.isSimulation || body.mode === "simulation" || body.mode === "SIMULATION") {
          isSimulation = true;
        }
      }
    } catch {
      // payload is optional
    }

    const execution = await executeWorkflow({
      workflowId: id,
      triggeredBy: isSimulation ? "SIMULATION" : "MANUAL",
      initialPayload,
      isSimulation,
    });

    return NextResponse.json({
      success: execution.status === "SUCCEEDED" || execution.status === "SIMULATED",
      isSimulation,
      execution,
    });
  } catch (error) {
    console.error("Execute Workflow API Error:", error);
    return NextResponse.json(
      { error: error.message || "Execution failed" },
      { status: 500 }
    );
  }
}
