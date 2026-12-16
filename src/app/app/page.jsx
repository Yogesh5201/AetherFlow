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
    <div className="space-y-6 font-sans animate-in fade-in-50 duration-200">
      {/* Operational Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-1">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              Command Studio
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-medium border border-emerald-500/20 whitespace-nowrap shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              Engine Online
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Topological DAG scheduler, step telemetry, and live execution runs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/app/integrations">
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 text-xs font-semibold h-8 border-border hover:bg-muted/50"
              title="Manage authenticated integrations and credentials"
            >
              <Puzzle className="h-3.5 w-3.5 text-primary" />
              <span>Integrations</span>
            </Button>
          </Link>
          <Link href="/app/workflows/new">
            <Button size="sm" className="gap-1.5 shadow-xs text-xs font-semibold h-8">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Create Pipeline</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Automation Quick Start Banner */}
      {showOnboarding && (
        <div className="relative rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/5 via-card to-card p-5 shadow-xs">
          <button
            onClick={() => setShowOnboarding(false)}
            className="absolute top-3 right-3 text-muted-foreground hover:text-foreground text-xs p-1"
            title="Dismiss guide"
          >
            ✕
          </button>
          <div className="flex items-start gap-3">
            <div className="h-8 w-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="space-y-3 w-full pr-6">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Automation Quick Start
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Three simple steps to orchestrate resilient, verified DAG automation pipelines:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card/60 p-3 text-xs min-w-0">
                  <div className="h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                    <Check className="h-3 w-3" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-semibold text-foreground block">1. Verified Integrations</span>
                    <p className="text-[10px] text-muted-foreground leading-relaxed mt-0.5">Tokens & webhooks secured with AES-256 encryption</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card/60 p-3 text-xs min-w-0">
                  <div className="h-5 w-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                    2
                  </div>
                  <div className="min-w-0">
                    <span className="font-semibold text-foreground block">2. Compile Workflow</span>
                    <p className="text-[10px] text-muted-foreground leading-relaxed mt-0.5">Synthesize from prompts or construct visual DAGs</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card/60 p-3 text-xs min-w-0">
                  <div className="h-5 w-5 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                    3
                  </div>
                  <div className="min-w-0">
                    <span className="font-semibold text-foreground block">3. Explicit Execution</span>
                    <p className="text-[10px] text-muted-foreground leading-relaxed mt-0.5">Test Run or Run Workflow with in-flight cancel controls</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* High-Precision Telemetry Strip (Linear Style) */}
      <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium text-[11px] uppercase tracking-wider font-mono">Total Runs</span>
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold font-mono text-foreground tabular-nums">
              {loading ? "—" : data.analytics?.totalExecutions || 0}
            </div>
            <p className="text-[10px] text-muted-foreground">All registered DAG pipelines</p>
          </div>

          <div className="p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium text-[11px] uppercase tracking-wider font-mono">Success Rate</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
              {loading ? "—" : data.analytics ? `${data.analytics.successRate}%` : "100%"}
            </div>
            <p className="text-[10px] text-muted-foreground">
              {loading ? "Loading telemetry..." : `${data.analytics?.successfulExecutions || 0} completed successfully`}
            </p>
          </div>

          <div className="p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium text-[11px] uppercase tracking-wider font-mono">Avg Latency</span>
              <TrendingUp className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="text-2xl font-bold font-mono text-foreground tabular-nums">
              {loading ? "—" : formatDuration(data.analytics?.avgDurationMs || 0)}
            </div>
            <p className="text-[10px] text-muted-foreground">Topological execution speed</p>
          </div>

          <div className="p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium text-[11px] uppercase tracking-wider font-mono">Cron Daemons</span>
              <Calendar className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="text-2xl font-bold font-mono text-foreground tabular-nums">
              {loading ? "—" : activeSchedules.length}
            </div>
            <p className="text-[10px] text-muted-foreground">Timezone-aware recurring tasks</p>
          </div>
        </div>
      </div>

      {/* Intelligent Synthesizer Prompt Bar */}
      <div className="rounded-2xl border border-primary/20 bg-card p-5 shadow-xs relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-primary font-semibold text-xs font-mono uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Natural-Language AST Synthesizer</span>
          </div>
          <span className="hidden sm:inline text-[10px] font-mono text-muted-foreground">
            Press Enter to compile
          </span>
        </div>

        <form onSubmit={handleGenerateWorkflow} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Every Friday at 5 PM, read data from my spreadsheet, generate a report, and email it to me"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-xs shadow-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground"
            />
          </div>
          <Button
            type="submit"
            disabled={generating || !prompt.trim()}
            className="rounded-xl px-5 py-2.5 font-semibold text-xs gap-1.5 shrink-0 h-auto shadow-sm"
          >
            {generating ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                <span>Compiling DAG...</span>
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
          <div className="mt-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-2.5 text-xs text-destructive font-medium flex items-center gap-2">
            <XCircle className="h-4 w-4 shrink-0" />
            <span>{promptError}</span>
          </div>
        )}

        {/* Suggestion Quick Tags */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span className="text-[10px] font-mono uppercase text-muted-foreground">Prompt Blueprints:</span>
          {[
            "Read spreadsheet rows every Friday and email me a PDF digest",
            "Send me a Telegram message every morning with weather and news",
            "When lead webhook arrives, filter score > 70 and alert Discord",
          ].map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPrompt(s)}
              className="rounded-lg border border-border bg-muted/40 px-2.5 py-0.5 text-[11px] hover:border-primary/50 hover:text-foreground transition-colors truncate max-w-xs"
            >
              &ldquo;{s}&rdquo;
            </button>
          ))}
        </div>
      </div>

      {/* Main Dual-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Configured Workflows & Execution Feed (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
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
                      className="flex items-center justify-between py-3 hover:bg-muted/30 px-2 rounded-lg transition-colors gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                          <Workflow className="h-4 w-4" />
                        </div>
                        <div>
                          <Link
                            href={`/app/workflows/${wf.id}`}
                            className="text-xs font-semibold hover:underline text-foreground"
                          >
                            {wf.title}
                          </Link>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge variant="outline" className="text-[9px] uppercase font-mono">
                              {wf.triggerType}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              Updated {formatDate(wf.updatedAt)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isRunningThis}
                          onClick={() => handleQuickRun(wf.id, true)}
                          className="text-[11px] gap-1 h-7 px-2 border-primary/30 text-primary hover:bg-primary/10 font-medium"
                          title="Test Run DAG without mutating live external accounts"
                        >
                          <FlaskConical className="h-3 w-3" />
                          <span>Test Run</span>
                        </Button>
                        <Button
                          size="sm"
                          disabled={isRunningThis}
                          onClick={() => handleQuickRun(wf.id, false)}
                          className="text-[11px] gap-1 h-7 px-2.5 font-medium bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs"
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
                    className="flex items-center justify-between py-2.5 hover:bg-muted/30 px-2 rounded-lg transition-colors gap-3"
                  >
                    <div className="flex items-center gap-3">
                      {exec.status === "SUCCEEDED" ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : exec.status === "FAILED" ? (
                        <XCircle className="h-4 w-4 text-destructive shrink-0" />
                      ) : (
                        <Clock className="h-4 w-4 text-amber-500 animate-spin shrink-0" />
                      )}
                      <div>
                        <Link
                          href={`/app/executions/${exec.id}`}
                          className="text-xs font-semibold hover:underline text-foreground"
                        >
                          {exec.workflowTitle}
                        </Link>
                        <div className="text-[10px] text-muted-foreground font-mono">
                          {exec.triggeredBy} • {formatDate(exec.startedAt)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-muted-foreground">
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
                            : exec.status === "RUNNING"
                            ? "outline"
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

        {/* Right Column: Health, Upcoming Schedules & Connectors (1 col) */}
        <div className="space-y-6">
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
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-semibold flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-primary" />
                <span>Next Scheduled Cron Runs</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-0">
              {loading ? (
                <p className="text-xs text-muted-foreground">Loading active schedules...</p>
              ) : activeSchedules.length === 0 ? (
                <p className="text-xs text-muted-foreground">No recurring schedules currently active.</p>
              ) : (
                activeSchedules.map((s) => (
                  <div key={s.id} className="rounded-xl border border-border p-2.5 text-xs bg-muted/20 space-y-0.5">
                    <div className="font-semibold text-foreground truncate">{s.workflow.title}</div>
                    <div className="text-muted-foreground font-mono text-[10px]">
                      {s.cronExpression} • {s.timezone}
                    </div>
                    {s.nextRunAt && (
                      <div className="text-primary text-[10px] font-medium font-mono pt-0.5">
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
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-xs font-semibold flex items-center gap-2">
                <Puzzle className="h-3.5 w-3.5 text-primary" />
                <span>Active Connectors</span>
              </CardTitle>
              <Link href="/app/integrations">
                <Button variant="ghost" size="sm" className="text-xs h-6 px-1.5 font-medium">
                  Manage
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-1.5 pt-0">
              {data.integrations.map((integ) => {
                const isConn = integ.isConnected || integ.status === "CONNECTED";
                return (
                  <div
                    key={integ.id}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-border/70 last:border-0 gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                          isConn
                            ? "bg-emerald-500 shadow-xs shadow-emerald-500/50"
                            : "bg-muted-foreground/40"
                        }`}
                      />
                      <span className="font-medium text-foreground truncate text-xs">
                        {integ.name || integ.id}
                      </span>
                    </div>
                    <Badge
                      variant={isConn ? "success" : "outline"}
                      className="text-[9px] uppercase font-mono shrink-0"
                    >
                      {isConn ? "CONNECTED" : "INACTIVE"}
                    </Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}