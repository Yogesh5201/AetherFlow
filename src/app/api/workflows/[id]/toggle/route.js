import { NextResponse } from "next/server";
import prisma from "@/lib/db.js";

export async function POST(request, { params }) {
  try {
    const { id } = params;
    const workflow = await prisma.workflow.findUnique({ where: { id } });

    if (!workflow) {
      return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    }

    const updated = await prisma.workflow.update({
      where: { id },
      data: { isPublished: !workflow.isPublished },
    });

    return NextResponse.json({ workflow: updated });
  } catch (error) {
    return NextResponse.json({ error: "Failed to toggle workflow" }, { status: 500 });
  }
}
