"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { WorkflowEditor } from "@/components/workflow/WorkflowEditor.jsx";

export default function EditWorkflowPage() {
  const params = useParams();
  const [workflow, setWorkflow] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWorkflow() {
      try {
        const res = await fetch(`/api/workflows/${params.id}`);
        const data = await res.json();
        setWorkflow(data.workflow);
      } catch (err) {
        console.error("Failed to load workflow:", err);
      } finally {
        setLoading(false);
      }
    }
    if (params.id) loadWorkflow();
  }, [params.id]);

  const handleSave = async (payload) => {
    const res = await fetch(`/api/workflows/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    return result.workflow;
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!workflow) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        Workflow not found.
      </div>
    );
  }

  return <WorkflowEditor initialWorkflow={workflow} onSave={handleSave} />;
}
