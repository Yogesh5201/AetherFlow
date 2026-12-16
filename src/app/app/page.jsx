"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Play,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  Puzzle,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  Layers,
  ShieldCheck,
  Check,
  Activity,
  Terminal,
  Workflow,
  Cpu,
  RotateCw,
  FlaskConical,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { formatDate, formatDuration } from "@/lib/utils.js";

export default function DashboardOverviewPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [promptError, setPromptError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [runningWorkflowId, setRunningWorkflowId] = useState(null);
  const [data, setData] = useState({
    workflows: [],
    executions: [],
    schedules: [],
    analytics: null,
    integrations: [],
  });
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [wfRes, execRes, schedRes, analyticsRes, integRes] = await Promise.all([
          fetch("/api/workflows"),
          fetch("/api/executions"),
          fetch("/api/schedules"),
          fetch("/api/analytics"),
          fetch("/api/integrations"),
        ]);

        const [wf, exec, sched, an, integ] = await Promise.all([
          wfRes.json(),
          execRes.json(),
          schedRes.json(),
          analyticsRes.json(),
          integRes.json(),
        ]);

        setData({
          workflows: wf.workflows || [],
          executions: exec.executions || [],
          schedules: sched.schedules || [],
          analytics: an.metrics || null,
          integrations: integ.integrations || [],
        });
      } catch (err) {
        console.error("Dashboard data load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const handleGenerateWorkflow = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setGenerating(true);
    setPromptError("");
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const result = await res.json();
      if (!res.ok || result.error) {
        throw new Error(result.error || "Failed to synthesize workflow from prompt.");
      }
      if (result.generated) {
        sessionStorage.setItem("aetherflow_new_workflow", JSON.stringify(result.generated));
        router.push("/app/workflows/new");
      }
    } catch (err) {
      console.error("Failed to generate workflow:", err);
      setPromptError(err.message || "Failed to compile prompt.");
    } finally {
      setGenerating(false);
    }
  };

  const handleQuickRun = async (workflowId, isSimulation = false) => {
    setRunningWorkflowId(workflowId);
    try {
      const res = await fetch(`/api/workflows/${workflowId}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isSimulation }),
      });
      const result = await res.json();
      if (result.execution) {
        router.push(`/app/executions/${result.execution.id}`);
      } else if (result.error) {
        alert("Run error: " + result.error);
      }
    } catch (err) {
      console.error("Run error:", err);
      alert("Failed to run workflow: " + err.message);
    } finally {
      setRunningWorkflowId(null);
    }
  };

  const activeSchedules = data.schedules.filter((s) => s.isActive);
  // Only alert for active/unresolved failures where the workflow's most recent run failed
  const latestRunByWorkflow = new Map();
  for (const exec of data.executions) {
    if (!latestRunByWorkflow.has(exec.workflowId)) {
      latestRunByWorkflow.set(exec.workflowId, exec);
    }
  }
  const failedRuns = Array.from(latestRunByWorkflow.values()).filter((e) => e.status === "FAILED");

  return (
    <div className="space-y-5 font-sans">
      {/* Operational Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground">
              Command Studio
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#35C995]/10 text-[#35C995] text-[11px] font-mono border border-[#35C995]/25 whitespace-nowrap shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-[#35C995] shrink-0" />
              Engine Online
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Synthesize DAG pipelines, dispatch executions, and monitor runtime telemetry.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/app/integrations">
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 text-xs h-8"
              title="Manage authenticated integrations and credentials"
            >
              <Puzzle className="h-3.5 w-3.5 text-[#45B8D5]" />
              <span>Integrations</span>
            </Button>
          </Link>
          <Link href="/app/workflows/new">
            <Button size="sm" className="gap-1.5 text-xs font-semibold h-8">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Create Pipeline</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Integrated Command Bar (Natural Language AST Synthesizer) */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-secondary">
          <div className="flex items-center gap-2 text-xs font-medium text-foreground">
            <Terminal className="h-3.5 w-3.5 text-[#45B8D5]" />
            <span>Natural Language AST Synthesizer</span>
          </div>
          <span className="hidden sm:inline text-[11px] font-mono text-muted-foreground">
            Enter to compile graph
          </span>
        </div>

        <div className="p-3.5 sm:p-4 space-y-2.5">
          <form onSubmit={handleGenerateWorkflow} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1 flex items-center rounded-md border border-border bg-background focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/40 transition-colors">
              <span className="pl-3 pr-2 text-[10px] font-mono text-[#45B8D5] select-none shrink-0">
                AST &gt;
              </span>
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Every Friday at 5 PM, read data from my spreadsheet, generate a report, and email it to me"
                className="w-full bg-transparent pr-3 py-2 text-xs text-foreground outline-none placeholder:text-muted-foreground/60"
              />
            </div>
            <Button
              type="submit"
              disabled={generating || !prompt.trim()}
              className="rounded-md px-4 font-semibold text-xs gap-1.5 shrink-0 h-9"
            >
              {generating ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  <span>Compiling...</span>
                </>
              ) : (
                <>
                  <span>Synthesize Pipeline</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </Button>
          </form>

          {promptError && (
            <div className="rounded-md border border-[#F47782]/35 bg-[#F47782]/10 p-2.5 text-xs text-[#F47782] font-medium flex items-center gap-2">
              <XCircle className="h-4 w-4 shrink-0" />
              <span>{promptError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span className="text-[10px] font-mono text-muted-foreground">Examples:</span>
            {[
              "Read spreadsheet rows every Friday and email me a PDF digest",
              "Send me a Telegram message every morning with weather and news",
              "When lead webhook arrives, filter score > 70 and alert Discord",
            ].map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPrompt(s)}
                className="rounded-md border border-border bg-secondary px-2 py-0.5 text-[11px] hover:border-primary/50 hover:text-foreground transition-colors truncate max-w-xs"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Slim Inline Quick-Start Checklist Strip (Zero Nested Boxes) */}
      {showOnboarding && (
        <div className="rounded-lg border border-border bg-secondary px-4 py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs min-w-0">
            <span className="font-mono text-[11px] text-primary font-medium shrink-0">
              Quick Start
            </span>
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#35C995] shrink-0" />
              <span>1. Connect encrypted integrations</span>
            </span>
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="text-[10px] font-mono text-foreground font-semibold">02</span>
              <span>Synthesize or edit DAG</span>
            </span>
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="text-[10px] font-mono text-foreground font-semibold">03</span>
              <span>Validate via Test Run or Run Live</span>
            </span>
          </div>
          <button
            onClick={() => setShowOnboarding(false)}
            className="text-muted-foreground hover:text-foreground text-xs px-1.5 py-0.5 rounded hover:bg-popover transition-colors self-end lg:self-auto shrink-0"
            title="Dismiss guide"
            aria-label="Dismiss guide"
          >
            ✕
          </button>
        </div>
      )}

      {/* Unified Telemetry Bar */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="px-4 py-3 space-y-0.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
              <span>Total Runs</span>
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="text-xl font-semibold font-mono text-foreground tabular-nums">
              {loading ? "—" : data.analytics?.totalExecutions || 0}
            </div>
            <p className="text-[11px] text-muted-foreground">Registered DAG runs</p>
          </div>

          <div className="px-4 py-3 space-y-0.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
              <span>Success Rate</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-[#35C995]" />
            </div>
            <div className="text-xl font-semibold font-mono text-[#35C995] tabular-nums">
              {loading ? "—" : data.analytics ? `${data.analytics.successRate}%` : "100%"}
            </div>
            <p className="text-[11px] text-muted-foreground">
              {loading ? "Loading telemetry..." : `${data.analytics?.successfulExecutions || 0} completed`}
            </p>
          </div>

          <div className="px-4 py-3 space-y-0.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
              <span>Avg Latency</span>
              <TrendingUp className="h-3.5 w-3.5 text-[#45B8D5]" />
            </div>
            <div className="text-xl font-semibold font-mono text-foreground tabular-nums">
              {loading ? "—" : formatDuration(data.analytics?.avgDurationMs || 0)}
            </div>
            <p className="text-[11px] text-muted-foreground">Topological step speed</p>
          </div>

          <div className="px-4 py-3 space-y-0.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
              <span>Cron Daemons</span>
              <Calendar className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="text-xl font-semibold font-mono text-foreground tabular-nums">
              {loading ? "—" : activeSchedules.length}
            </div>
            <p className="text-[11px] text-muted-foreground">Active recurring tasks</p>
          </div>
        </div>
      </div>

      {/* Main Asymmetric 12-Col Operational Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Configured Workflows & Execution Feed (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Workflows List */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-sm font-semibold">Configured Pipelines</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Automated workflows ready for topological execution
                </CardDescription>
              </div>
              <Link href="/app/workflows">
                <Button variant="ghost" size="sm" className="text-xs h-7 gap-1">
                  All pipelines <ChevronRight className="h-3 w-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="divide-y divide-border pt-0">
              {loading ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  Loading configured pipelines...
                </div>
              ) : data.workflows.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  No workflows created yet. Use the prompt synthesizer above to compile your first pipeline.
                </div>
              ) : (
                data.workflows.slice(0, 4).map((wf) => {
                  const isRunningThis = runningWorkflowId === wf.id;
                  return (
                    <div
                      key={wf.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between py-2.5 hover:bg-popover/40 px-2 -mx-2 rounded-md transition-colors gap-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-7 w-7 rounded-md bg-secondary border border-border text-primary flex items-center justify-center shrink-0">
                          <Workflow className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/app/workflows/${wf.id}`}
                            className="text-xs font-medium hover:text-primary transition-colors text-foreground block truncate"
                          >
                            {wf.title}
                          </Link>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-muted-foreground font-mono">
                            <span className="text-[#45B8D5]">{wf.triggerType}</span>
                            <span>·</span>
                            <span>Updated {formatDate(wf.updatedAt)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isRunningThis}
                          onClick={() => handleQuickRun(wf.id, true)}
                          className="text-[11px] gap-1 h-7 px-2.5"
                          title="Test Run DAG without mutating live external accounts"
                        >
                          <FlaskConical className="h-3 w-3 text-[#45B8D5]" />
                          <span>Test Run</span>
                        </Button>
                        <Button
                          size="sm"
                          disabled={isRunningThis}
                          onClick={() => handleQuickRun(wf.id, false)}
                          className="text-[11px] gap-1 h-7 px-2.5 font-semibold"
                          title="Run Workflow immediately"
                        >
                          {isRunningThis ? (
                            <RotateCw className="h-3 w-3 animate-spin" />
                          ) : (
                            <Play className="h-3 w-3 fill-current" />
                          )}
                          <span>Run Workflow</span>
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Recent Executions Stream */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-sm font-semibold">Step Telemetry & Executions</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Live status transitions, step runtimes, and output inspection
                </CardDescription>
              </div>
              <Link href="/app/executions">
                <Button variant="ghost" size="sm" className="text-xs h-7 gap-1">
                  Full history <ChevronRight className="h-3 w-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="divide-y divide-border pt-0">
              {loading ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  Loading execution telemetry...
                </div>
              ) : data.executions.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  No execution records yet. Click &ldquo;Run&rdquo; on any workflow to start an execution.
                </div>
              ) : (
                data.executions.slice(0, 5).map((exec) => (
                  <div
                    key={exec.id}
                    className="flex items-center justify-between py-2.5 hover:bg-popover/40 px-2 -mx-2 rounded-md transition-colors gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`h-2 w-2 rounded-full shrink-0 ${
                          exec.status === "SUCCEEDED"
                            ? "bg-[#35C995]"
                            : exec.status === "SIMULATED" || exec.triggeredBy === "SIMULATION"
                            ? "bg-[#45B8D5]"
                            : exec.status === "FAILED"
                            ? "bg-[#F47782]"
                            : "bg-[#F0B45E]"
                        }`}
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/app/executions/${exec.id}`}
                          className="text-xs font-medium hover:text-primary transition-colors text-foreground block truncate"
                        >
                          {exec.workflowTitle}
                        </Link>
                        <div className="text-[10px] text-muted-foreground font-mono">
                          {exec.triggeredBy} · {formatDate(exec.startedAt)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-mono text-muted-foreground tabular-nums">
                        {formatDuration(exec.durationMs)}
                      </span>
                      <Badge
                        variant={
                          exec.status === "SUCCEEDED"
                            ? "success"
                            : exec.status === "SIMULATED" || exec.triggeredBy === "SIMULATION"
                            ? "info"
                            : exec.status === "CANCELLED"
                            ? "secondary"
                            : exec.status === "RUNNING"
                            ? "warning"
                            : "destructive"
                        }
                        className="text-[9px] font-mono"
                      >
                        {exec.status === "SIMULATED" || exec.triggeredBy === "SIMULATION"
                          ? "TEST RUN"
                          : exec.status}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Health, Upcoming Schedules & Connectors (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Attention Banner if failed executions exist */}
          {failedRuns.length > 0 && (
            <Card className="border-destructive/30 bg-destructive/5">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2 text-destructive font-semibold text-xs">
                  <AlertCircle className="h-4 w-4" />
                  <span>Requires Attention</span>
                </div>
              </CardHeader>
              <CardContent className="text-xs space-y-2">
                <p className="text-muted-foreground">
                  {failedRuns.length} execution halted on an error:
                </p>
                <div className="rounded border border-destructive/20 bg-card p-2 text-foreground font-mono text-[10px] truncate">
                  {failedRuns[0].errorMessage || "Error during step execution."}
                </div>
                <Link href={`/app/executions/${failedRuns[0].id}`}>
                  <Button size="sm" variant="destructive" className="w-full text-xs h-8 mt-1">
                    Inspect Failure Logs
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Upcoming Schedules */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border">
              <CardTitle className="text-xs font-semibold flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-[#45B8D5]" />
                <span>Scheduled Daemons</span>
              </CardTitle>
              <Link href="/app/schedules">
                <Button variant="ghost" size="sm" className="text-xs h-6 px-1.5 font-medium">
                  Manage
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="divide-y divide-border pt-0">
              {loading ? (
                <p className="text-xs text-muted-foreground py-4">Loading active schedules...</p>
              ) : activeSchedules.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4">No recurring schedules currently active.</p>
              ) : (
                activeSchedules.map((s) => (
                  <div key={s.id} className="py-2.5 text-xs space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-foreground truncate">{s.workflow.title}</span>
                      <span className="text-[10px] font-mono text-[#35C995] shrink-0">ACTIVE</span>
                    </div>
                    <div className="text-muted-foreground font-mono text-[10px]">
                      {s.cronExpression} · {s.timezone}
                    </div>
                    {s.nextRunAt && (
                      <div className="text-[#45B8D5] text-[10px] font-mono">
                        Next: {formatDate(s.nextRunAt)}
                      </div>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Connected Integrations Status */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border">
              <CardTitle className="text-xs font-semibold flex items-center gap-2">
                <Puzzle className="h-3.5 w-3.5 text-primary" />
                <span>Connector Health</span>
              </CardTitle>
              <Link href="/app/integrations">
                <Button variant="ghost" size="sm" className="text-xs h-6 px-1.5 font-medium">
                  Configure
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="pt-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {data.integrations.map((integ) => {
                  const isConn = integ.isConnected || integ.status === "CONNECTED";
                  return (
                    <div
                      key={integ.id}
                      className="flex items-center justify-between rounded-md border border-border bg-secondary px-2.5 py-1.5 text-xs gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                            isConn ? "bg-[#35C995]" : "bg-muted-foreground/40"
                          }`}
                        />
                        <span className="font-medium text-foreground truncate text-[11px]">
                          {integ.name || integ.id}
                        </span>
                      </div>
                      <span
                        className={`text-[9px] font-mono shrink-0 ${
                          isConn ? "text-[#35C995]" : "text-muted-foreground"
                        }`}
                      >
                        {isConn ? "OK" : "OFF"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}