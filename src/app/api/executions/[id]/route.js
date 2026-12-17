import { NextResponse } from "next/server";
import prisma from "@/lib/db.js";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const execution = await prisma.execution.findUnique({
      where: { id },
      include: {
        steps: {
          orderBy: { startedAt: "asc" },
        },
        workflow: {
          select: {
            id: true,
            title: true,
            description: true,
            triggerType: true,
            definition: true,
          },
        },
      },
    });

    if (!execution) {
      return NextResponse.json({ error: "Execution not found" }, { status: 404 });
    }

    return NextResponse.json({
      execution: {
        ...execution,
        inputData: execution.inputData ? JSON.parse(execution.inputData) : null,
        outputData: execution.outputData ? JSON.parse(execution.outputData) : null,
        steps: execution.steps.map((s) => ({
          ...s,
          input: s.input ? JSON.parse(s.input) : null,
          output: s.output ? JSON.parse(s.output) : null,
        })),
      },
    });
  } catch (error) {
    console.error("Get Execution Error:", error);
    return NextResponse.json({ error: "Failed to fetch execution detail" }, { status: 500 });
  }
}
