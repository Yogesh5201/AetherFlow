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
    <div className="w-full rounded-lg border border-border bg-card overflow-hidden shadow-lg shadow-black/25">
      {/* Simulation Header */}
      <div className="flex flex-wrap items-center justify-between px-4 py-2.5 border-b border-border bg-secondary gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-[#35C995]" />
          <span className="text-xs font-medium text-foreground font-mono">
            dag-runtime-trace
          </span>
          <Badge variant="outline" className="text-[10px] font-mono">
            O(V + E)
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
      <div className="px-4 py-3 border-b border-border bg-background/60">
        <div className="flex items-start gap-2.5">
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-popover border border-border text-[#45B8D5] shrink-0 mt-0.5">
            PROMPT
          </span>
          <p className="text-xs text-foreground leading-relaxed">
            &ldquo;Every morning at 8:00 AM, ingest latest Stripe revenue metrics, generate an executive digest with AI, and post to leadership on Telegram.&rdquo;
          </p>
        </div>
      </div>

      {/* Visual Connected DAG Canvas */}
      <div className="p-4 sm:p-5 bg-grid-pattern relative overflow-x-auto">
        <div className="min-w-[540px] grid grid-cols-4 gap-3 relative py-3">
          {/* Subtle connection track behind nodes */}
          <div className="absolute left-10 right-10 top-1/2 -translate-y-1/2 h-[1.5px] bg-border z-0" />

          {/* Animated active progress wire */}
          <motion.div
            className="absolute left-10 top-1/2 -translate-y-1/2 h-[1.5px] bg-[#45B8D5] z-0"
            initial={{ width: "0%" }}
            animate={{
              width: `${(Math.min(currentStep, STEPS.length - 1) / (STEPS.length - 1)) * 84}%`,
            }}
            transition={{ duration: 0.45, ease: "easeInOut" }}
          />

          {/* Connected Steps */}
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isPassed = currentStep > idx;
            const isCurrent = currentStep === idx;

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
                  animate={{ y: isCurrent ? -2 : 0 }}
                  transition={{ duration: 0.15 }}
                  className={`w-full rounded-lg border p-2.5 transition-colors text-left bg-card ${
                    isCurrent
                      ? "border-primary ring-1 ring-primary/40 bg-popover"
                      : isPassed
                      ? "border-[#35C995]/50 hover:border-[#35C995]"
                      : "border-border hover:border-muted-foreground/40 opacity-85"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-md ${
                        isPassed
                          ? "bg-[#35C995]/15 text-[#35C995]"
                          : isCurrent
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {isPassed ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Icon className="h-3 w-3" />
                      )}
                    </div>

                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-medium ${
                        isPassed
                          ? "bg-[#35C995]/15 text-[#35C995]"
                          : isCurrent
                          ? "bg-primary/15 text-primary"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {isPassed ? "OK" : isCurrent ? "RUN" : "WAIT"}
                    </span>
                  </div>

                  <div className="font-medium text-[11px] text-foreground truncate">
                    {step.label}
                  </div>
                  <div className="text-[9px] text-muted-foreground font-mono truncate mt-0.5">
                    {step.badge}
                  </div>
                </motion.div>

                <span className="text-[9px] text-muted-foreground mt-1.5 font-mono">
                  node-{idx + 1}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Inspector & Evidence Panel */}
      <div className="border-t border-border p-4 bg-secondary flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <Terminal className="h-3.5 w-3.5 text-[#45B8D5] shrink-0 mt-0.5" />
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-foreground truncate">
                {STEPS[selectedStep].label}
              </span>
              <Badge variant="outline" className="text-[9px] font-mono">
                {STEPS[selectedStep].type}
              </Badge>
            </div>
            <pre className="text-[10px] font-mono text-muted-foreground overflow-x-auto bg-background px-2.5 py-1.5 rounded-md border border-border">
              {JSON.stringify(STEPS[selectedStep].detail, null, 2)}
            </pre>
          </div>
        </div>

        <div className="text-left sm:text-right shrink-0">
          <span className="text-[10px] text-muted-foreground font-mono block">
            Execution State
          </span>
          <span className="text-xs font-medium text-[#35C995] font-mono">
            {isCompleted ? "Succeeded · 1.42s" : `Step ${currentStep + 1}/${STEPS.length} active`}
          </span>
        </div>
      </div>
    </div>
  );
}
