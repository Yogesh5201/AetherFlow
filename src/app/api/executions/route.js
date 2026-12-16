import { NextResponse } from "next/server";
import prisma from "@/lib/db.js";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const workflowId = searchParams.get("workflowId");
    const search = searchParams.get("search");

    const where = {};
    if (status && status !== "ALL") {
      if (status === "SIMULATED") {
        where.OR = [{ status: "SIMULATED" }, { triggeredBy: "SIMULATION" }];
      } else if (status === "SUCCEEDED") {
        where.status = "SUCCEEDED";
        where.triggeredBy = { not: "SIMULATION" };
      } else {
        where.status = status;
      }
    }
    if (workflowId) {
      where.workflowId = workflowId;
    }
    if (search) {
      where.workflowTitle = { contains: search };
    }

    const executions = await prisma.execution.findMany({
      where,
      orderBy: { startedAt: "desc" },
      take: 50,
      include: {
        steps: {
          select: {
            id: true,
            nodeId: true,
            nodeName: true,
            status: true,
            durationMs: true,
          },
        },
      },
    });

    return NextResponse.json({ executions });
  } catch (error) {
    console.error("Executions API Error:", error);
    return NextResponse.json({ error: "Failed to fetch executions" }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const clearFailed = searchParams.get("clearFailed");

    if (clearFailed === "true") {
      const failedExecs = await prisma.execution.findMany({
        where: { status: "FAILED" },
        select: { id: true },
      });
      const ids = failedExecs.map((e) => e.id);
      await prisma.executionStep.deleteMany({ where: { executionId: { in: ids } } });
      await prisma.execution.deleteMany({ where: { id: { in: ids } } });
      return NextResponse.json({ success: true, count: ids.length });
    }

    if (id) {
      await prisma.executionStep.deleteMany({ where: { executionId: id } });
      await prisma.execution.delete({ where: { id } });
      return NextResponse.json({ success: true, message: "Execution deleted" });
    }

    return NextResponse.json({ error: "Missing id or clearFailed parameter" }, { status: 400 });
  } catch (error) {
    console.error("Delete Execution Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
