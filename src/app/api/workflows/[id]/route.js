import { NextResponse } from "next/server";
import prisma from "@/lib/db.js";
import { validateWorkflow } from "@/lib/workflow/validator.js";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const workflow = await prisma.workflow.findUnique({
      where: { id },
      include: {
        executions: {
          take: 10,
          orderBy: { startedAt: "desc" },
        },
        schedules: true,
      },
    });

    if (!workflow) {
      return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    }

    return NextResponse.json({
      workflow: {
        ...workflow,
        definition: typeof workflow.definition === "string" ? JSON.parse(workflow.definition) : workflow.definition,
      },
    });
  } catch (error) {
    console.error("Get Workflow Error:", error);
    return NextResponse.json({ error: "Failed to fetch workflow" }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { title, description, triggerType, definition, isPublished } = body;

    const existing = await prisma.workflow.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    }

    if (definition) {
      const validation = validateWorkflow(definition);
      if (!validation.isValid) {
        return NextResponse.json(
          { error: "Workflow graph is invalid", details: validation.errors },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.workflow.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(triggerType !== undefined && { triggerType }),
        ...(isPublished !== undefined && { isPublished }),
        ...(definition !== undefined && { definition: JSON.stringify(definition) }),
      },
    });

    return NextResponse.json({ workflow: updated });
  } catch (error) {
    console.error("Update Workflow Error:", error);
    return NextResponse.json({ error: "Failed to update workflow" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    await prisma.workflow.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete Workflow Error:", error);
    return NextResponse.json({ error: "Failed to delete workflow" }, { status: 500 });
  }
}
