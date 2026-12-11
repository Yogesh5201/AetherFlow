import { NextResponse } from "next/server";
import prisma from "@/lib/db.js";
import { getSessionUser } from "@/lib/auth.js";
import { validateWorkflow } from "@/lib/workflow/validator.js";
import { CreateWorkflowSchema } from "@/lib/workflow/schema.js";

export async function GET() {
  try {
    const user = await getSessionUser();
    const where = user ? { userId: user.id } : {};

    const workflows = await prisma.workflow.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: {
        executions: {
          take: 1,
          orderBy: { startedAt: "desc" },
          select: { status: true, completedAt: true, durationMs: true },
        },
        schedules: {
          take: 1,
          select: { cronExpression: true, isActive: true, nextRunAt: true },
        },
      },
    });

    return NextResponse.json({ workflows });
  } catch (error) {
    console.error("List Workflows Error:", error);
    return NextResponse.json({ error: "Failed to fetch workflows" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getSessionUser();
    let userId = user?.id;

    if (!userId) {
      // Find or fallback to demo user
      const demo = await prisma.user.findFirst();
      userId = demo?.id;
    }

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parseResult = CreateWorkflowSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parseResult.error.format() },
        { status: 400 }
      );
    }

    const { title, description, triggerType, definition } = parseResult.data;

    // Validate graph integrity
    const validation = validateWorkflow(definition);
    if (!validation.isValid) {
      return NextResponse.json(
        { error: "Workflow graph is invalid", details: validation.errors },
        { status: 400 }
      );
    }

    const workflow = await prisma.workflow.create({
      data: {
        userId,
        title,
        description,
        triggerType,
        definition: JSON.stringify(definition),
        isPublished: false,
      },
    });

    // Create initial version record
    await prisma.workflowVersion.create({
      data: {
        workflowId: workflow.id,
        versionNumber: 1,
        definition: JSON.stringify(definition),
        changelog: "Initial creation",
      },
    });

    return NextResponse.json({ workflow }, { status: 201 });
  } catch (error) {
    console.error("Create Workflow Error:", error);
    return NextResponse.json({ error: error.message || "Failed to create workflow" }, { status: 500 });
  }
}
