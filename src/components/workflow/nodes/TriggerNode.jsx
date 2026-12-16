"use client";

import { Handle, Position } from "@xyflow/react";
import { Play, Calendar, Webhook, FileUp } from "lucide-react";
import { cn } from "@/lib/utils.js";

const ICONS = {
  MANUAL: Play,
  SCHEDULED: Calendar,
  WEBHOOK: Webhook,
  FILE_UPLOAD: FileUp,
};

export function TriggerNode({ id, data, selected }) {
  const Icon = ICONS[data.type] || Play;
  const preview = data.config?.cron || data.config?.endpoint || data.description || "Initiates pipeline";

  return (
    <div
      className={cn(
        "w-[232px] rounded-lg border bg-card overflow-hidden transition-colors select-none relative group shadow-md shadow-black/25",
        selected
          ? "border-[#35C995] ring-2 ring-[#35C995]/30"
          : "border-border hover:border-[#35C995]/60"
      )}
    >
      {/* Header Strip */}
      <div className="flex items-center justify-between px-2.5 py-1.5 bg-popover border-b border-border">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#35C995]" />
          <span className="text-[9px] font-mono font-semibold text-[#35C995]">
            TRIGGER
          </span>
        </div>
        <span className="text-[9px] font-mono text-muted-foreground truncate max-w-[110px]">
          {data.type || "MANUAL"}
        </span>
      </div>

      {/* Node Body */}
      <div className="p-2.5 space-y-1.5">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#35C995]/15 text-[#35C995] shrink-0">
            <Icon className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-semibold text-foreground truncate">
            {data.label || "Trigger Event"}
          </span>
        </div>
        <p className="text-[10px] text-muted-foreground font-mono truncate bg-background/60 px-2 py-1 rounded border border-border/60">
          {preview}
        </p>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!bg-[#35C995] !w-2.5 !h-2.5 !border-2 !border-background"
      />
    </div>
  );
}
