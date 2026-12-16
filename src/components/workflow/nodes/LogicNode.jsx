"use client";

import { Handle, Position } from "@xyflow/react";
import { GitBranch, Filter, Clock, Repeat, ArrowRightLeft } from "lucide-react";
import { cn } from "@/lib/utils.js";

const ICONS = {
  CONDITION: GitBranch,
  FILTER: Filter,
  DELAY: Clock,
  LOOP: Repeat,
  TRANSFORM: ArrowRightLeft,
};

export function LogicNode({ data, selected }) {
  const Icon = ICONS[data.type] || GitBranch;
  const cfg = data.config || {};
  const preview =
    cfg.condition ||
    (cfg.delayMs ? `${cfg.delayMs}ms delay` : null) ||
    data.description ||
    "Flow control rule";

  return (
    <div
      className={cn(
        "w-[232px] rounded-lg border bg-card overflow-hidden transition-colors select-none relative group shadow-md shadow-black/25",
        selected
          ? "border-[#F0B45E] ring-2 ring-[#F0B45E]/30"
          : "border-border hover:border-[#F0B45E]/60"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-[#F0B45E] !w-2.5 !h-2.5 !border-2 !border-background"
      />

      {/* Header Strip */}
      <div className="flex items-center justify-between px-2.5 py-1.5 bg-popover border-b border-border">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#F0B45E]" />
          <span className="text-[9px] font-mono font-semibold text-[#F0B45E]">
            LOGIC
          </span>
        </div>
        <span className="text-[9px] font-mono text-muted-foreground truncate max-w-[110px]">
          {data.type || "LOGIC"}
        </span>
      </div>

      {/* Node Body */}
      <div className="p-2.5 space-y-1.5">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#F0B45E]/15 text-[#F0B45E] shrink-0">
            <Icon className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-semibold text-foreground truncate">
            {data.label || "Logic Step"}
          </span>
        </div>
        <p className="text-[10px] text-muted-foreground font-mono truncate bg-background/60 px-2 py-1 rounded border border-border/60">
          {preview}
        </p>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!bg-[#F0B45E] !w-2.5 !h-2.5 !border-2 !border-background"
      />
    </div>
  );
}
