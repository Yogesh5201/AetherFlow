"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { WorkflowEditor } from "@/components/workflow/WorkflowEditor.jsx";

export default function NewWorkflowPage() {
  const router = useRouter();
  const [initialData, setInitialData] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const generatedRaw = sessionStorage.getItem("aetherflow_new_workflow");
      if (generatedRaw) {
        const generated = JSON.parse(generatedRaw);
        sessionStorage.removeItem("aetherflow_new_workflow");
        setInitialData({
          title: generated.title || "AI Generated Workflow",
          description: generated.description,
          triggerType: generated.triggerType,
          definition: generated.definition,
          isPublished: false,
        });
      }
    } catch (e) {
      console.error(e);
    }
    setReady(true);
  }, []);

  const handleSave = async (payload) => {
    const res = await fetch("/api/workflows", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    if (result.workflow) {
      router.push(`/app/workflows/${result.workflow.id}`);
      return result.workflow;
    }
    return null;
  };

  if (!ready) return null;

  return <WorkflowEditor initialWorkflow={initialData} onSave={handleSave} />;
}
