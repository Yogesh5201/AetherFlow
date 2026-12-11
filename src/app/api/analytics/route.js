import { NextResponse } from "next/server";
import prisma from "@/lib/db.js";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const totalExecutions = await prisma.execution.count();
    const successfulExecutions = await prisma.execution.count({
      where: { status: { in: ["SUCCEEDED", "SIMULATED"] } },
    });
    const failedExecutions = await prisma.execution.count({
      where: { status: "FAILED" },
    });

    // Exclude cancelled executions from being marked as system errors
    const nonFailedExecutions = totalExecutions - failedExecutions;
    const successRate = totalExecutions > 0
      ? Math.round((nonFailedExecutions / totalExecutions) * 100)
      : 100;
    const failureRate = totalExecutions > 0 ? Math.round((failedExecutions / totalExecutions) * 100) : 0;

    // Calculate average duration
    const executionsWithDuration = await prisma.execution.findMany({
      where: { durationMs: { not: null } },
      select: { durationMs: true },
      take: 100,
    });

    const avgDurationMs =
      executionsWithDuration.length > 0
        ? Math.round(
            executionsWithDuration.reduce((acc, curr) => acc + (curr.durationMs || 0), 0) /
              executionsWithDuration.length
          )
        : 0;

    // Workflow frequency
    const workflows = await prisma.workflow.findMany({
      select: {
        id: true,
        title: true,
        _count: {
          select: { executions: true },
        },
      },
      take: 5,
      orderBy: {
        executions: {
          _count: "desc",
        },
      },
    });

    // Activity timeline (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentRuns = await prisma.execution.findMany({
      where: { startedAt: { gte: sevenDaysAgo } },
      select: { startedAt: true, status: true },
      orderBy: { startedAt: "asc" },
    });

    // Group by date
    const dayMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      dayMap[dateKey] = { date: dateKey, succeeded: 0, failed: 0, total: 0 };
    }

    for (const run of recentRuns) {
      const runDate = new Date(run.startedAt);
      const dateKey = runDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      if (dayMap[dateKey]) {
        dayMap[dateKey].total++;
        if (run.status === "SUCCEEDED" || run.status === "SIMULATED") dayMap[dateKey].succeeded++;
        if (run.status === "FAILED") dayMap[dateKey].failed++;
      }
    }

    const activityData = Object.values(dayMap);

    return NextResponse.json({
      metrics: {
        totalExecutions,
        successfulExecutions,
        failedExecutions,
        successRate,
        failureRate,
        avgDurationMs,
      },
      topWorkflows: workflows.map((w) => ({
        id: w.id,
        title: w.title,
        executionCount: w._count.executions,
      })),
      activityData,
    });
  } catch (error) {
    console.error("Analytics API Error:", error);
    return NextResponse.json({ error: "Failed to generate analytics" }, { status: 500 });
  }
}
