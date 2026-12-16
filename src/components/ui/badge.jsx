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
          "border-border bg-secondary text-secondary-foreground",
        destructive:
          "border-[#E36D78]/25 bg-[#E36D78]/10 text-[#c93f4d] dark:text-[#E36D78]",
        success:
          "border-[#38B98A]/25 bg-[#38B98A]/10 text-[#1b8a62] dark:text-[#38B98A]",
        warning:
          "border-[#E6AD62]/30 bg-[#E6AD62]/10 text-[#b4731e] dark:text-[#E6AD62]",
        outline:
          "border-border bg-secondary/70 text-muted-foreground",
        indigo:
          "border-primary/25 bg-primary/10 text-primary",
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
            variant === "success" && "bg-[#38B98A]",
            variant === "destructive" && "bg-[#E36D78]",
            variant === "warning" && "bg-[#E6AD62]",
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
