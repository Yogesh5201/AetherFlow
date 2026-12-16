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
  const cfg = data.config || {};
  const preview =
    cfg.url ||
    (cfg.owner && cfg.repo ? `${cfg.owner}/${cfg.repo}` : null) ||
    cfg.channelId ||
    cfg.videoId ||
    cfg.filePath ||
    cfg.to ||
    cfg.chatId ||
    cfg.prompt ||
    data.description ||
    "Configured action";

  return (
    <div
      className={cn(
        "w-[232px] rounded-lg border bg-card overflow-hidden transition-colors select-none relative group shadow-md shadow-black/25",
        selected
          ? "border-primary ring-2 ring-primary/30"
          : "border-border hover:border-primary/60"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-primary !w-2.5 !h-2.5 !border-2 !border-background"
      />

      {/* Header Strip */}
      <div className="flex items-center justify-between px-2.5 py-1.5 bg-popover border-b border-border">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span className="text-[9px] font-mono font-semibold text-primary">
            ACTION
          </span>
        </div>
        <span className="text-[9px] font-mono text-muted-foreground truncate max-w-[120px]">
          {data.type || "ACTION"}
        </span>
      </div>

      {/* Node Body */}
      <div className="p-2.5 space-y-1.5">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/15 text-primary shrink-0">
            <Icon className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-semibold text-foreground truncate">
            {data.label || "Action Step"}
          </span>
        </div>
        <p className="text-[10px] text-muted-foreground font-mono truncate bg-background/60 px-2 py-1 rounded border border-border/60">
          {preview}
        </p>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!bg-primary !w-2.5 !h-2.5 !border-2 !border-background"
      />
    </div>
  );
}
