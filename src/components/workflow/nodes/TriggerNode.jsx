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

export function TriggerNode({ data, selected }) {
  const Icon = ICONS[data.type] || Play;

  return (
    <div
      className={cn(
        "min-w-[210px] rounded-xl border bg-card p-3 shadow-xs transition-all select-none relative group",
        selected
          ? "border-emerald-500 ring-2 ring-emerald-500/20 shadow-md"
          : "border-border hover:border-emerald-500/50"
      )}
    >
      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="text-[9px] font-mono font-bold tracking-wider text-emerald-600 dark:text-emerald-400 uppercase">
            TRIGGER
          </span>
          <span className="text-xs font-semibold text-foreground truncate max-w-[145px]">
            {data.label || "Trigger Event"}
          </span>
        </div>
      </div>

      {data.description && (
        <p className="mt-2 text-[10px] text-muted-foreground line-clamp-1 border-t border-border/60 pt-1.5 font-sans">
          {data.description}
        </p>
      )}

      {/* Target handle none; Source handle on right */}
      <Handle
        type="source"
        position={Position.Right}
        className="!bg-emerald-500 !w-2.5 !h-2.5 !border-2 !border-background shadow-xs"
      />
    </div>
  );
}
