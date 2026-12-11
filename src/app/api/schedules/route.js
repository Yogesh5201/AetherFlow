import { NextResponse } from "next/server";
import prisma from "@/lib/db.js";

export async function GET() {
  try {
    const schedules = await prisma.schedule.findMany({
      include: {
        workflow: {
          select: {
            id: true,
            title: true,
            isPublished: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ schedules });
  } catch (error) {
    console.error("List Schedules Error:", error);
    return NextResponse.json({ error: "Failed to fetch schedules" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { id, action, workflowId, cronExpression, timezone } = body;

    // Creation path: new schedules start INACTIVE requiring explicit activation
    if (!id && workflowId) {
      const schedule = await prisma.schedule.create({
        data: {
          workflowId,
          cronExpression: cronExpression || "0 8 * * *",
          timezone: timezone || "UTC",
          isActive: false, // Explicit consent: inactive by default
          nextRunAt: null,
        },
      });
      return NextResponse.json({ schedule }, { status: 201 });
    }

    if (!id) {
      return NextResponse.json({ error: "Schedule ID required" }, { status: 400 });
    }

    const schedule = await prisma.schedule.findUnique({ where: { id } });
    if (!schedule) {
      return NextResponse.json({ error: "Schedule not found" }, { status: 404 });
    }

    let newActiveState = schedule.isActive;
    if (action === "TOGGLE") {
      newActiveState = !schedule.isActive;
    } else if (action === "PAUSE" || action === "DISABLE") {
      newActiveState = false;
    } else if (action === "RESUME" || action === "ACTIVATE") {
      newActiveState = true;
    }

    const updated = await prisma.schedule.update({
      where: { id },
      data: {
        isActive: newActiveState,
        nextRunAt: newActiveState ? new Date(Date.now() + 24 * 3600 * 1000) : null,
      },
    });

    return NextResponse.json({ schedule: updated });
  } catch (error) {
    console.error("Schedule POST Error:", error);
    return NextResponse.json({ error: "Failed to update schedule" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { id, cronExpression, timezone, isActive } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "Schedule ID required" }, { status: 400 });
    }

    const updated = await prisma.schedule.update({
      where: { id },
      data: {
        ...(cronExpression !== undefined && { cronExpression }),
        ...(timezone !== undefined && { timezone }),
        ...(isActive !== undefined && { isActive }),
        ...(isActive === true && { nextRunAt: new Date(Date.now() + 24 * 3600 * 1000) }),
        ...(isActive === false && { nextRunAt: null }),
      },
    });

    return NextResponse.json({ schedule: updated });
  } catch (error) {
    console.error("Update Schedule Error:", error);
    return NextResponse.json({ error: "Failed to update schedule" }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Schedule ID required" }, { status: 400 });
    }

    await prisma.schedule.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Schedule deleted successfully" });
  } catch (error) {
    console.error("Delete Schedule Error:", error);
    return NextResponse.json({ error: "Failed to delete schedule" }, { status: 500 });
  }
}
