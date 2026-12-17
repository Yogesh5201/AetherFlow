"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  ArrowLeft,
  ChevronRight,
  Terminal,
  FileCode,
  Layers,
  Sparkles,
  Mail,
  Copy,
  Check,
  FlaskConical,
  StopCircle,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { formatDate, formatDuration } from "@/lib/utils.js";

export default function ExecutionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [execution, setExecution] = useState(null);
  const [selectedStep, setSelectedStep] = useState(null);
  const [retrying, setRetrying] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const loadExecution = async () => {
    try {
      const res = await fetch(`/api/executions/${params.id}`);
      const data = await res.json();
      if (data.execution) {
        setExecution(data.execution);
        if (!selectedStep && data.execution.steps?.length > 0) {
          setSelectedStep(data.execution.steps[0]);
        } else if (selectedStep) {
          const freshStep = data.execution.steps?.find((s) => s.id === selectedStep.id);
          if (freshStep) setSelectedStep(freshStep);
        }
      }
    } catch (err) {
      console.error("Fetch execution error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.id) loadExecution();
  }, [params.id]);

  // Polling for live status while running or cancelling
  useEffect(() => {
    if (!execution) return;
    if (execution.status === "RUNNING" || execution.status === "CANCEL_REQUESTED") {
      const interval = setInterval(() => {
        loadExecution();
      }, 1500);
      return () => clearInterval(interval);
    }
  }, [execution?.status, params.id]);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      const res = await fetch(`/api/executions/${params.id}/retry`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.execution) {
        router.push(`/app/executions/${data.execution.id}`);
      }
    } catch (err) {
      console.error("Retry error:", err);
    } finally {
      setRetrying(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm("Are you sure you want to stop this running execution? In-flight requests will be terminated.")) {
      return;
    }
    setCancelling(true);
    try {
      const res = await fetch(`/api/executions/${params.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Execution cancelled by operator via Command Studio." }),
      });
      const data = await res.json();
      if (data.status) {
        setExecution((prev) => ({
          ...prev,
          status: data.status,
          errorMessage: data.message || "Execution cancelled by operator request.",
        }));
      }
    } catch (err) {
      console.error("Cancel error:", err);
    } finally {
      setCancelling(false);
      loadExecution();
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!execution) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Execution record not found.
      </div>
    );
  }

  const isRunning = execution.status === "RUNNING";
  const isCancelling = execution.status === "CANCEL_REQUESTED";
  const isCancelled = execution.status === "CANCELLED";

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/app/executions">
            <Button variant="ghost" size="iconSm" className="h-8 w-8 text-muted-foreground">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground font-sans">
                {execution.workflowTitle}
              </h1>
              <Badge
                variant={
                  execution.status === "SUCCEEDED"
                    ? "success"
                    : execution.status === "SIMULATED" || execution.triggeredBy === "SIMULATION"
                    ? "warning"
                    : execution.status === "CANCELLED"
                    ? "secondary"
                    : execution.status === "RUNNING" || execution.status === "CANCEL_REQUESTED"
                    ? "outline"
                    : "destructive"
                }
                className="text-[10px] font-mono"
              >
                {execution.status === "SIMULATED" || execution.triggeredBy === "SIMULATION"
                  ? "TEST RUN"
                  : execution.status}
              </Badge>
            </div>
            {execution.workflow?.description && (
              <p className="text-xs text-muted-foreground mt-1 max-w-3xl leading-relaxed break-words">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/80 mr-1.5">
                  Prompt:
                </span>
                {execution.workflow.description}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1 font-mono">
              <span>Run: {execution.id}</span>
              <span>•</span>
              <span>Trigger: {execution.triggeredBy}</span>
              {execution.workflowId && (
                <>
                  <span>•</span>
                  <Link
                    href={`/app/workflows/${execution.workflowId}`}
                    className="text-primary hover:underline"
                  >
                    Open in DAG Editor
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Stop / Cancel Run Button when active */}
          {(isRunning || isCancelling) && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleCancel}
              disabled={cancelling || isCancelling}
              className="gap-1.5 text-xs h-8"
            >
              {cancelling || isCancelling ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Stopping In-Flight...</span>
                </>
              ) : (
                <>
                  <StopCircle className="h-3.5 w-3.5" />
                  <span>Stop Run</span>
                </>
              )}
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={handleRetry}
            disabled={retrying || isRunning || isCancelling}
            className="gap-1.5 text-xs h-8"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{retrying ? "Retrying..." : "Safe Retry"}</span>
          </Button>
        </div>
      </div>

      {/* Unified Execution Telemetry Strip */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="px-4 py-3 space-y-0.5">
            <span className="text-[11px] text-muted-foreground font-mono">
              Wall Duration
            </span>
            <div className="text-lg font-semibold font-mono text-foreground tabular-nums">
              {formatDuration(execution.durationMs)}
            </div>
          </div>

          <div className="px-4 py-3 space-y-0.5">
            <span className="text-[11px] text-muted-foreground font-mono">
              Started At
            </span>
            <div className="text-xs font-medium text-foreground mt-1">
              {formatDate(execution.startedAt)}
            </div>
          </div>

          <div className="px-4 py-3 space-y-0.5">
            <span className="text-[11px] text-muted-foreground font-mono">
              Completed At
            </span>
            <div className="text-xs font-medium text-foreground mt-1">
              {execution.completedAt ? formatDate(execution.completedAt) : "In Progress..."}
            </div>
          </div>

          <div className="px-4 py-3 space-y-0.5">
            <span className="text-[11px] text-muted-foreground font-mono">
              DAG Steps
            </span>
            <div className="text-lg font-semibold font-mono text-foreground tabular-nums">
              {execution.steps?.length || 0}
            </div>
          </div>
        </div>
      </div>

      {/* Cancellation Banner */}
      {(isCancelled || isCancelling) && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs space-y-1.5 animate-in fade-in-50">
          <div className="flex items-center gap-2 font-semibold text-amber-800 dark:text-amber-300">
            <StopCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span>{isCancelling ? "Cancellation In Progress..." : "Execution Cancelled by Operator"}</span>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            {execution.errorMessage || "The run was stopped by user request. In-flight operations were aborted and subsequent DAG steps were terminated."}
          </p>
        </div>
      )}

      {/* Test Run / Simulation Banner */}
      {(execution.status === "SIMULATED" || execution.triggeredBy === "SIMULATION") && (
        <div className="rounded-lg border border-[#45B8D5]/30 bg-[#45B8D5]/10 px-4 py-3 text-xs space-y-1">
          <div className="flex items-center gap-2 font-medium text-[#45B8D5]">
            <FlaskConical className="h-4 w-4 shrink-0" />
            <span>Test Run Mode Active</span>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            Topological order, node dispatch, and token interpolation (<code className="text-foreground font-mono">{"{{node.output.*}}"}</code>) were validated without mutating live external accounts.
          </p>
        </div>
      )}

      {/* Failure Banner */}
      {execution.status === "FAILED" && execution.errorMessage && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive font-mono space-y-2 animate-in fade-in-50">
          <div className="font-semibold flex items-center gap-1.5 text-sm">
            <XCircle className="h-4 w-4" />
            <span>Execution Halted on Failure</span>
          </div>
          <p className="leading-relaxed">{execution.errorMessage}</p>
          {(execution.errorMessage.toLowerCase().includes("token") ||
            execution.errorMessage.toLowerCase().includes("api key") ||
            execution.errorMessage.toLowerCase().includes("credentials") ||
            execution.errorMessage.toLowerCase().includes("webhook") ||
            execution.errorMessage.toLowerCase().includes("chat id")) && (
            <div className="pt-1">
              <Link href="/app/integrations">
                <Button size="sm" variant="outline" className="text-xs h-7 border-destructive/40 text-destructive hover:bg-destructive/10 font-sans">
                  Configure Integration Credentials &rarr;
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Dual Column Step Timeline & Output Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Step List Timeline */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3 border-b border-border">
            <CardTitle className="text-xs font-semibold flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 text-primary" />
              <span>Step Execution Order</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 p-3">
            {execution.steps?.map((step, idx) => {
              const isSelected = selectedStep?.id === step.id;
              return (
                <button
                  key={step.id}
                  onClick={() => setSelectedStep(step)}
                  className={`w-full flex items-center justify-between rounded-md p-2.5 text-left text-xs transition-colors border ${
                    isSelected
                      ? "border-primary bg-popover text-foreground font-medium"
                      : "border-border bg-secondary/50 hover:bg-popover/60 text-muted-foreground"
                  }`}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    {step.status === "SUCCEEDED" ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#35C995] shrink-0" />
                    ) : step.status === "CANCELLED" ? (
                      <StopCircle className="h-3.5 w-3.5 text-[#F0B45E] shrink-0" />
                    ) : step.status === "RUNNING" ? (
                      <Loader2 className="h-3.5 w-3.5 text-[#45B8D5] animate-spin shrink-0" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-[#F47782] shrink-0" />
                    )}
                    <div className="flex flex-col overflow-hidden text-left">
                      <span className="text-xs font-medium text-foreground truncate">
                        {idx + 1}. {step.nodeName}
                      </span>
                      <span className="text-[9px] text-muted-foreground font-mono uppercase">
                        {step.nodeType}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground shrink-0">
                    {formatDuration(step.durationMs)}
                  </span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Step Detail Inspector */}
        <div className="lg:col-span-2 space-y-4">
          {selectedStep ? (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border">
                <div>
                  <CardTitle className="text-sm font-semibold text-foreground">
                    {selectedStep.nodeName}
                  </CardTitle>
                  <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                    Node: {selectedStep.nodeId} • Status: {selectedStep.status}
                  </p>
                </div>
                <Badge
                  variant={
                    selectedStep.status === "SUCCEEDED"
                      ? "success"
                      : selectedStep.status === "CANCELLED"
                      ? "secondary"
                      : "destructive"
                  }
                  className="text-[9px]"
                >
                  {selectedStep.status}
                </Badge>
              </CardHeader>

              <CardContent className="space-y-4 p-5 text-xs">
                {/* Synthesized AI Report Card if Step generated text */}
                {selectedStep.output?.text && (
                  <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-primary">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4" />
                        <span>
                          Synthesized AI Report ({selectedStep.output.provider === "gemini" ? "Google Gemini 2.5 Flash" : selectedStep.output.provider})
                        </span>
                      </div>
                      <button
                        onClick={() => copyToClipboard(selectedStep.output.text)}
                        className="text-[11px] text-muted-foreground hover:text-foreground font-medium flex items-center gap-1"
                      >
                        {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                        <span>{copied ? "Copied" : "Copy Text"}</span>
                      </button>
                    </div>
                    <div className="text-xs text-foreground whitespace-pre-wrap leading-relaxed font-sans bg-card p-3.5 rounded-lg border border-border shadow-xs">
                      {selectedStep.output.text}
                    </div>
                  </div>
                )}

                {/* Live Email Delivery Notice if Step sent an email */}
                {selectedStep.output?.delivered && selectedStep.output?.provider === "resend" && (
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                      <Mail className="h-4 w-4" />
                      <span>Live Email Delivered (Resend API)</span>
                    </div>
                    <p className="text-muted-foreground text-[11px]">
                      Delivered to <strong>{selectedStep.output.recipient}</strong>. Resend ID: <code className="font-mono">{selectedStep.output.id}</code>.
                    </p>
                  </div>
                )}

                {/* Simulated Step Output Notice */}
                {selectedStep.output?.isSimulated && (
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-400">
                      <FlaskConical className="h-4 w-4" />
                      <span>Test Run Output (Simulated Step)</span>
                    </div>
                    <p className="text-muted-foreground text-[11px]">
                      {selectedStep.output.simulationNotice || "Realistic mock parameters flowed through this step for verification without external network dispatch."}
                    </p>
                  </div>
                )}

                {/* Input Parameters */}
                <div>
                  <div className="flex items-center gap-1.5 font-medium text-foreground mb-1.5">
                    <FileCode className="h-3.5 w-3.5 text-[#45B8D5]" />
                    <span>Interpolated Input Parameters</span>
                  </div>
                  <pre className="rounded-md border border-border bg-background p-3 font-mono text-[11px] overflow-x-auto text-foreground leading-relaxed">
                    {JSON.stringify(selectedStep.input || {}, null, 2)}
                  </pre>
                </div>

                {/* Output Evidence */}
                <div>
                  <div className="flex items-center gap-1.5 font-medium text-foreground mb-1.5">
                    <Terminal className="h-3.5 w-3.5 text-[#35C995]" />
                    <span>Step Output &amp; Verification Evidence</span>
                  </div>
                  <pre className="rounded-md border border-border bg-background p-3 font-mono text-[11px] overflow-x-auto text-foreground leading-relaxed">
                    {JSON.stringify(selectedStep.output || {}, null, 2)}
                  </pre>
                </div>

                {selectedStep.errorMessage && (
                  <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive font-mono text-[11px]">
                    {selectedStep.errorMessage}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="p-8 text-center text-xs text-muted-foreground">
              Select a step to inspect payload and execution evidence.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
