import { NextResponse } from "next/server";
import { generateWorkflowFromPrompt } from "@/lib/workflow/ai-generator.js";

export async function POST(request) {
  try {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Instruction prompt is required" }, { status: 400 });
    }

    const generated = await generateWorkflowFromPrompt(prompt);
    return NextResponse.json({ generated });
  } catch (error) {
    console.error("AI Workflow Generation Error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate workflow" }, { status: 500 });
  }
}
