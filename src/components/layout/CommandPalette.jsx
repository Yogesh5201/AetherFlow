"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  PlusCircle,
  Workflow,
  Sparkles,
  History,
  Puzzle,
  CalendarClock,
  BarChart3,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider.jsx";

export function CommandPalette({ isOpen, onClose }) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onClose ? onClose() : null;
      }
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  const actions = [
    { label: "New Workflow", icon: PlusCircle, action: () => router.push("/app/workflows/new") },
    { label: "View All Workflows", icon: Workflow, action: () => router.push("/app/workflows") },
    { label: "Browse Templates", icon: Sparkles, action: () => router.push("/app/templates") },
    { label: "Recent Executions", icon: History, action: () => router.push("/app/executions") },
    { label: "Manage Integrations", icon: Puzzle, action: () => router.push("/app/integrations") },
    { label: "Schedules & Cron", icon: CalendarClock, action: () => router.push("/app/schedules") },
    { label: "Analytics Dashboard", icon: BarChart3, action: () => router.push("/app/analytics") },
    {
      label: `Switch to ${theme === "light" ? "Dark" : "Light"} Mode`,
      icon: theme === "light" ? Moon : Sun,
      action: toggleTheme,
    },
  ];

  const filtered = actions.filter((a) =>
    a.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-background/80 backdrop-blur-sm">
      <div
        className="fixed inset-0"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg rounded-xl border border-border bg-card p-2 shadow-2xl animate-in fade-in-0 zoom-in-95">
        <div className="flex items-center gap-2 border-b border-border px-3 pb-2 pt-1">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            autoFocus
            type="text"
            placeholder="Type a command or jump to page..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
            ESC
          </kbd>
        </div>

        <div className="max-h-72 overflow-y-auto p-1 space-y-0.5">
          {filtered.length === 0 ? (
            <div className="p-4 text-center text-xs text-muted-foreground">
              No results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((item, index) => {
              const Icon = item.icon;
              return (
                <button
                  key={index}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-foreground hover:bg-accent transition-colors text-left"
                >
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <span>{item.label}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
