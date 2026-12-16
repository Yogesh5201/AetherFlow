"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  RotateCcw,
  ChevronRight,
  Filter,
  FlaskConical,
  StopCircle,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { formatDate, formatDuration } from "@/lib/utils.js";

export default function ExecutionsPage() {
  const [executions, setExecutions] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchExecutions = async (signal) => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (filter !== "ALL") query.set("status", filter);
      if (search) query.set("search", search);

      const res = await fetch(`/api/executions?${query.toString()}`, signal ? { signal } : undefined);
      const data = await res.json();
      setExecutions(data.executions || []);
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchExecutions(controller.signal);
    return () => controller.abort();
  }, [filter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchExecutions();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-sans">
            Execution Observability
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Real-time verification, step logs, and execution traces across all pipelines.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => fetchExecutions()} className="gap-1.5 text-xs h-8 shrink-0">
          <RotateCcw className="h-3 w-3" />
          <span>Refresh Feed</span>
        </Button>
      </div>

      {/* Filter Chips & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto p-1 bg-muted/30 rounded-lg border border-border">
          {["ALL", "SUCCEEDED", "SIMULATED", "FAILED", "CANCELLED", "RUNNING"].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                filter === st
                  ? "bg-card text-foreground shadow-xs border border-border"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-64 shrink-0">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search executions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-input bg-card pl-8 pr-3 py-1.5 text-xs outline-none focus:border-primary placeholder:text-muted-foreground shadow-xs"
          />
        </form>
      </div>

      {/* Observability Table */}
      <Card className="overflow-hidden border border-border">
        <CardContent className="p-0 divide-y divide-border">
          {loading ? (
            <div className="py-16 text-center text-xs text-muted-foreground space-y-2">
              <Loader2 className="h-5 w-5 mx-auto animate-spin text-primary" />
              <div>Loading execution traces...</div>
            </div>
          ) : executions.length === 0 ? (
            <div className="py-16 text-center text-xs text-muted-foreground space-y-2">
              <Clock className="h-6 w-6 mx-auto text-muted-foreground/60" />
              <div>No executions recorded matching this criteria.</div>
            </div>
          ) : (
            executions.map((exec) => (
              <Link
                key={exec.id}
                href={`/app/executions/${exec.id}`}
                className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors group"
              >
                <div className="flex items-center gap-3.5">
                  {exec.status === "SUCCEEDED" ? (
                    <div className="h-7 w-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                  ) : exec.status === "SIMULATED" || exec.triggeredBy === "SIMULATION" ? (
                    <div className="h-7 w-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0" title="Test Run (Simulated)">
                      <FlaskConical className="h-4 w-4" />
                    </div>
                  ) : exec.status === "CANCELLED" || exec.status === "CANCEL_REQUESTED" ? (
                    <div className="h-7 w-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0" title="Execution Stopped">
                      <StopCircle className="h-4 w-4" />
                    </div>
                  ) : exec.status === "FAILED" ? (
                    <div className="h-7 w-7 rounded-lg bg-destructive/10 text-destructive flex items-center justify-center shrink-0">
                      <XCircle className="h-4 w-4" />
                    </div>
                  ) : (
                    <div className="h-7 w-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  )}

                  <div>
                    <div className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                      {exec.workflowTitle}
                    </div>
                    <div className="text-[10px] text-muted-foreground flex items-center gap-2 mt-0.5 font-mono">
                      <span>{exec.triggeredBy}</span>
                      <span>•</span>
                      <span>{formatDate(exec.startedAt)}</span>
                      <span>•</span>
                      <span>{exec.steps?.length || 0} steps executed</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs text-muted-foreground">
                    {formatDuration(exec.durationMs)}
                  </span>
                  <Badge
                    variant={
                      exec.status === "SUCCEEDED"
                        ? "success"
                        : exec.status === "SIMULATED" || exec.triggeredBy === "SIMULATION"
                        ? "warning"
                        : exec.status === "CANCELLED"
                        ? "secondary"
                        : exec.status === "RUNNING" || exec.status === "CANCEL_REQUESTED"
                        ? "outline"
                        : "destructive"
                    }
                    className="text-[9px] font-mono"
                  >
                    {exec.status === "SIMULATED" || exec.triggeredBy === "SIMULATION"
                      ? "TEST RUN"
                      : exec.status}
                  </Badge>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                </div>
              </Link>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
