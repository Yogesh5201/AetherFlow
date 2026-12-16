import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils.js";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-tight transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground",
        secondary:
          "border-border bg-popover text-muted-foreground",
        destructive:
          "border-[#F47782]/30 bg-[#F47782]/10 text-[#c93f4d] dark:text-[#F47782]",
        success:
          "border-[#35C995]/30 bg-[#35C995]/10 text-[#1b8a62] dark:text-[#35C995]",
        warning:
          "border-[#F0B45E]/30 bg-[#F0B45E]/10 text-[#b4731e] dark:text-[#F0B45E]",
        info:
          "border-[#45B8D5]/30 bg-[#45B8D5]/10 text-[#0e7490] dark:text-[#45B8D5]",
        outline:
          "border-border bg-secondary text-muted-foreground",
        indigo:
          "border-primary/30 bg-primary/10 text-primary",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({ className, variant, dot = false, ...props }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full shrink-0",
            variant === "success" && "bg-[#35C995]",
            variant === "destructive" && "bg-[#F47782]",
            variant === "warning" && "bg-[#F0B45E]",
            variant === "info" && "bg-[#45B8D5]",
            variant === "indigo" && "bg-primary",
            (!variant || variant === "default") && "bg-primary-foreground",
            variant === "secondary" && "bg-muted-foreground",
            variant === "outline" && "bg-primary"
          )}
        />
      )}
      {props.children}
    </div>
  );
}

export { Badge, badgeVariants };
