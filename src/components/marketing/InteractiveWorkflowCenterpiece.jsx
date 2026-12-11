"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Clock,
  Send,
  Database,
  ArrowRight,
  Terminal,
  ShieldAlert,
  Info,
} from "lucide-react";
import { Badge } from "@/components/ui/badge.jsx";
import { Button } from "@/components/ui/button.jsx";

const STEPS = [
  {
    id: "step-1",
    label: "Scheduled Trigger",
    type: "TRIGGER",
    badge: "Cron: 0 8 * * *",
    description: "Fires daily at 08:00 UTC",
    detail: { triggerTime: "08:00:00 UTC", scheduled: true, idempotencyKey: "sched_9f821a" },
    icon: Clock,
    color: "emerald",
  },
  {
    id: "step-2",
    label: "Ingest Stripe Data",
    type: "HTTP_REQUEST",
    badge: "GET /v1/balance",
    description: "Retrieves gross volumetric revenue",
    detail: { status: 200, volume_usd: "$42,850.20", new_subscriptions: 18, refunds: 0 },
    icon: Database,
    color: "blue",
  },
  {
    id: "step-3",
    label: "AI Synthesis (Gemini)",
    type: "AI_GENERATE",
    badge: "gemini-2.5-flash",
    description: "Synthesizes bulleted leadership digest",
    detail: {
      text: "Daily Revenue: $42,850 (+14% vs 7d avg). 18 new enterprise accounts converted. Churn rate: 0.0%.",
      confidence: "99.4%",
    },
    icon: Sparkles,
    color: "indigo",
  },
  {
    id: "step-4",
    label: "Dispatch Telegram Alert",
    type: "TELEGRAM_MESSAGE",
    badge: "Channel: @executive_metrics",
    description: "Posts formatted Markdown embed",
    detail: { messageId: 98142, delivered: true, readReceipt: true },
    icon: Send,
    color: "indigo",
  },
];

export function InteractiveWorkflowCenterpiece() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hoveredStep, setHoveredStep] = useState(null);
  const [selectedStep, setSelectedStep] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= STEPS.length) {
          return 0; // Loop or stay at finish
        }
        return prev + 1;
      });
    }, 2200);

    return () => clearInterval(timer);
  }, [isPlaying]);

  const activeIndex = Math.min(currentStep, STEPS.length - 1);
  const isCompleted = currentStep >= STEPS.length;

  return (
    <div className="w-full rounded-2xl border border-border bg-card/90 shadow-xl overflow-hidden backdrop-blur-md">
      {/* Simulation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-4 border-b border-border bg-muted/30 gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
          <span className="text-xs font-semibold tracking-tight text-foreground uppercase font-mono">
            Signature Engine Simulator
          </span>
          <Badge variant="outline" className="text-[10px] font-mono text-muted-foreground">
            Interactive Preview
          </Badge>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsPlaying(!isPlaying)}
            className="h-7 px-2.5 text-xs gap-1.5"
            title={isPlaying ? "Pause simulation" : "Play simulation"}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            <span>{isPlaying ? "Pause" : "Resume"}</span>
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setCurrentStep(0);
              setIsPlaying(true);
            }}
            className="h-7 px-2.5 text-xs gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </Button>
        </div>
      </div>

      {/* Natural Language Instruction Bar */}
      <div className="p-6 border-b border-border bg-gradient-to-r from-primary/5 via-indigo-500/5 to-transparent">
        <div className="flex items-start gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-primary uppercase tracking-wider font-mono">
              Natural Language Prompt
            </div>
            <p className="text-sm font-medium text-foreground mt-0.5">
              &ldquo;Every morning at 8:00 AM, ingest latest Stripe revenue metrics, generate a clean executive digest with AI, and post to leadership on Telegram.&rdquo;
            </p>
          </div>
        </div>
      </div>

      {/* Visual Connected DAG Canvas */}
      <div className="p-6 md:p-8 bg-grid-pattern relative overflow-x-auto">
        <div className="min-w-[700px] flex items-center justify-between relative py-6">
          {/* Subtle connection track behind nodes */}
          <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-[2px] bg-border z-0" />

          {/* Animated active pulse wire */}
          <motion.div
            className="absolute left-8 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-emerald-500 via-primary to-indigo-600 z-0"
            initial={{ width: "0%" }}
            animate={{
              width: `${(Math.min(currentStep, STEPS.length - 1) / (STEPS.length - 1)) * 90}%`,
            }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
          />

          {/* Connected Steps */}
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isPassed = currentStep > idx;
            const isCurrent = currentStep === idx;
            const isPending = currentStep < idx;

            return (
              <div
                key={step.id}
                onClick={() => setSelectedStep(idx)}
                onMouseEnter={() => setHoveredStep(idx)}
                onMouseLeave={() => setHoveredStep(null)}
                className="relative z-10 flex flex-col items-center cursor-pointer group"
              >
                {/* Node Card */}
                <motion.div
                  animate={{
                    scale: isCurrent ? 1.05 : 1,
                    y: isCurrent ? -4 : 0,
                  }}
                  transition={{ duration: 0.2 }}
                  className={`w-40 rounded-xl border p-3.5 transition-all text-left bg-card shadow-sm ${
                    isCurrent
                      ? "border-primary ring-2 ring-primary/20 shadow-md"
                      : isPassed
                      ? "border-emerald-500/40 hover:border-emerald-500"
                      : "border-border hover:border-primary/40 opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                        isPassed
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : isCurrent
                          ? "bg-primary text-white"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isPassed ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Icon className="h-3.5 w-3.5" />
                      )}
                    </div>

                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                        isPassed
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : isCurrent
                          ? "bg-primary/10 text-primary animate-pulse"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isPassed ? "DONE" : isCurrent ? "ACTIVE" : "QUEUED"}
                    </span>
                  </div>

                  <div className="font-semibold text-xs text-foreground truncate">
                    {step.label}
                  </div>
                  <div className="text-[10px] text-muted-foreground font-mono truncate mt-0.5">
                    {step.badge}
                  </div>
                </motion.div>

                {/* Node Subtitle */}
                <span className="text-[10px] text-muted-foreground mt-2 font-mono">
                  Step 0{idx + 1}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Inspector & Evidence Panel */}
      <div className="border-t border-border p-5 bg-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3 max-w-xl">
          <Terminal className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground">
                Inspection: {STEPS[selectedStep].label}
              </span>
              <Badge variant="outline" className="text-[9px] font-mono">
                {STEPS[selectedStep].type}
              </Badge>
            </div>
            <pre className="text-[11px] font-mono text-muted-foreground overflow-x-auto bg-muted/40 p-2 rounded border border-border">
              {JSON.stringify(STEPS[selectedStep].detail, null, 2)}
            </pre>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <span className="text-[10px] text-muted-foreground uppercase font-mono block">
              Simulated State
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
              {isCompleted ? "Execution Complete (1.42s)" : `Step ${currentStep + 1} of ${STEPS.length} Running`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
