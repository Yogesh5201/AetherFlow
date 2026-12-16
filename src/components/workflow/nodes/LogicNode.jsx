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

  return (
    <div
      className={cn(
        "min-w-[210px] rounded-xl border bg-card p-3 transition-colors select-none relative group",
        selected
          ? "border-[#E6AD62] ring-1 ring-[#E6AD62]/35"
          : "border-border hover:border-[#E6AD62]/50"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-[#E6AD62] !w-2.5 !h-2.5 !border-2 !border-background shadow-xs"
      />

      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E6AD62]/10 text-[#E6AD62] shrink-0">
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="text-[9px] font-mono font-semibold tracking-wider text-[#E6AD62] uppercase">
            LOGIC
          </span>
          <span className="text-xs font-semibold text-foreground truncate max-w-[145px]">
            {data.label || "Logic Step"}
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
        className="!bg-amber-500 !w-2.5 !h-2.5 !border-2 !border-background shadow-xs"
      />
    </div>
  );
}
