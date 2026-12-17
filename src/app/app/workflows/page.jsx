"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Play,
  Sparkles,
  Clock,
  Trash2,
  ArrowRight,
  Workflow,
  Search,
  Filter,
  CheckCircle2,
  RotateCw,
  FlaskConical,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Input } from "@/components/ui/input.jsx";
import { formatDate } from "@/lib/utils.js";

export default function WorkflowsPage() {
  const router = useRouter();
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [runningId, setRunningId] = useState(null);

  const fetchWorkflows = async () => {
    try {
      const res = await fetch("/api/workflows");
      const data = await res.json();
      setWorkflows(data.workflows || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const handleRun = async (e, id, isSimulation = false) => {
    e.stopPropagation();
    setRunningId(id);
    try {
      const res = await fetch(`/api/workflows/${id}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isSimulation }),
      });
      const data = await res.json();
      if (data.execution) {
        router.push(`/app/executions/${data.execution.id}`);
      } else if (data.error) {
        alert("Execution Error: " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Run failed: " + err.message);
    } finally {
      setRunningId(null);
    }
  };

  const handleTogglePublish = async (e, id, currentPublished) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/workflows/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !currentPublished }),
      });
      if (res.ok) {
        setWorkflows((prev) =>
          prev.map((w) => (w.id === id ? { ...w, isPublished: !currentPublished } : w))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this workflow?")) return;
    try {
      await fetch(`/api/workflows/${id}`, { method: "DELETE" });
      setWorkflows((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const filteredWorkflows = workflows.filter((w) =>
    w.title.toLowerCase().includes(search.toLowerCase()) ||
    (w.description && w.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Automated Pipelines
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Orchestrate validated sequences of triggers, HTTP requests, AI transforms, and channels.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/app/workflows/new">
            <Button size="sm" className="gap-1.5 shadow-xs text-xs font-semibold h-8">
              <Plus className="h-3.5 w-3.5" />
              <span>New Pipeline</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
        <div className="relative w-full sm:w-72">
          <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search pipelines..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 text-xs h-8"
          />
        </div>
        <div className="text-xs text-muted-foreground font-mono">
          {filteredWorkflows.length} {filteredWorkflows.length === 1 ? "pipeline" : "pipelines"}
        </div>
      </div>

      {/* Workflows Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredWorkflows.map((wf) => {
          const isRunning = runningId === wf.id;
          return (
            <div
              key={wf.id}
              onClick={() => router.push(`/app/workflows/${wf.id}`)}
              className="cursor-pointer hover:border-primary/50 transition-all flex flex-col justify-between group p-5 rounded-2xl border border-border bg-card shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Workflow className="h-4 w-4" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => handleTogglePublish(e, wf.id, wf.isPublished)}
                      title={wf.isPublished ? "Click to set to Draft mode" : "Click to activate workflow"}
                      className="cursor-pointer"
                    >
                      <Badge variant={wf.isPublished ? "success" : "outline"} className="text-[9px] font-mono hover:opacity-80 transition-opacity">
                        {wf.isPublished ? "Active" : "Draft"}
                      </Badge>
                    </button>
                    <button
                      onClick={(e) => handleDelete(e, wf.id)}
                      className="text-muted-foreground hover:text-destructive p-1 rounded transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete pipeline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors break-words">
                    {wf.title}
                  </h2>
                  <p
                    title={wf.description || ""}
                    className="text-xs text-muted-foreground line-clamp-3 mt-1 leading-relaxed break-words"
                  >
                    {wf.description || "Topological DAG automation pipeline."}
                  </p>
                </div>
              </div>

              <div className="pt-3.5 mt-3 border-t border-border flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 min-w-0 shrink">
                  <Badge variant="outline" className="text-[9px] font-mono shrink-0 uppercase">
                    {wf.triggerType}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground font-mono truncate whitespace-nowrap">
                    {formatDate(wf.updatedAt)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isRunning}
                    onClick={(e) => handleRun(e, wf.id, true)}
                    className="h-7 text-[11px] gap-1 px-2 border-primary/30 text-primary hover:bg-primary/10 font-medium whitespace-nowrap"
                    title="Test Run: Validates DAG execution without external side effects"
                  >
                    <FlaskConical className="h-3 w-3 shrink-0" />
                    <span>Test</span>
                  </Button>
                  <Button
                    size="sm"
                    disabled={isRunning}
                    onClick={(e) => handleRun(e, wf.id, false)}
                    className="h-7 text-[11px] gap-1 px-2.5 font-medium bg-primary hover:bg-primary/90 text-primary-foreground whitespace-nowrap"
                    title="Run Workflow: Explicit immediate execution"
                  >
                    {isRunning ? (
                      <RotateCw className="h-3 w-3 animate-spin shrink-0" />
                    ) : (
                      <Play className="h-3 w-3 fill-current shrink-0" />
                    )}
                    <span>Run</span>
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}