import { NextResponse } from "next/server";
import prisma from "@/lib/db.js";
import { executeWorkflow } from "@/lib/workflow/executor.js";

export async function POST(request, { params }) {
  try {
    const { id } = params;
    const existing = await prisma.execution.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Execution not found" }, { status: 404 });
    }

    let initialPayload = {};
    if (existing.inputData) {
      try {
        initialPayload = JSON.parse(existing.inputData);
      } catch {}
    }

    const isSimulation = existing.triggeredBy === "SIMULATION" || existing.status === "SIMULATED";

    const newExecution = await executeWorkflow({
      workflowId: existing.workflowId,
      triggeredBy: isSimulation ? "SIMULATION" : "RETRY",
      initialPayload,
      isSimulation,
    });

    return NextResponse.json({
      success: newExecution.status === "SUCCEEDED" || newExecution.status === "SIMULATED",
      execution: newExecution,
    });
  } catch (error) {
    console.error("Retry Execution Error:", error);
    return NextResponse.json({ error: error.message || "Retry failed" }, { status: 500 });
  }
}
