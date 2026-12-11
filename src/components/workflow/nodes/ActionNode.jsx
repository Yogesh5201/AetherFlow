"use client";

import { Handle, Position } from "@xyflow/react";
import { Globe, Mail, Send, Sparkles, FileText, Monitor, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils.js";

const ICONS = {
  HTTP_REQUEST: Globe,
  SEND_EMAIL: Mail,
  TELEGRAM_MESSAGE: Send,
  DISCORD_MESSAGE: MessageSquare,
  AI_GENERATE: Sparkles,
  CSV_PDF_REPORT: FileText,
  BROWSER_ACTION: Monitor,
};

export function ActionNode({ data, selected }) {
  const Icon = ICONS[data.type] || Sparkles;

  return (
    <div
      className={cn(
        "min-w-[210px] rounded-xl border bg-card p-3 shadow-xs transition-all select-none relative group",
        selected
          ? "border-primary ring-2 ring-primary/20 shadow-md"
          : "border-border hover:border-primary/50"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-primary !w-2.5 !h-2.5 !border-2 !border-background shadow-xs"
      />

      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="text-[9px] font-mono font-bold tracking-wider text-primary uppercase">
            ACTION
          </span>
          <span className="text-xs font-semibold text-foreground truncate max-w-[145px]">
            {data.label || "Action Step"}
          </span>
        </div>
      </div>

      {data.description && (
        <p className="mt-2 text-[10px] text-muted-foreground line-clamp-1 border-t border-border/60 pt-1.5 font-sans">
          {data.description}
        </p>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="!bg-primary !w-2.5 !h-2.5 !border-2 !border-background shadow-xs"
      />
    </div>
  );
}
