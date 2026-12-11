"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Workflow,
  Sparkles,
  History,
  Puzzle,
  CalendarClock,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  ChevronsUpDown,
} from "lucide-react";
import { cn } from "@/lib/utils.js";
import { Logomark } from "@/components/ui/Logomark.jsx";
import { Button } from "@/components/ui/button.jsx";

const NAV_ITEMS = [
  { label: "Overview", href: "/app", icon: LayoutDashboard },
  { label: "Workflows", href: "/app/workflows", icon: Workflow },
  { label: "Templates", href: "/app/templates", icon: Sparkles },
  { label: "Executions", href: "/app/executions", icon: History },
  { label: "Integrations", href: "/app/integrations", icon: Puzzle },
  { label: "Schedules", href: "/app/schedules", icon: CalendarClock },
  { label: "Analytics", href: "/app/analytics", icon: BarChart3 },
  { label: "Settings", href: "/app/settings", icon: Settings },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState(null);
  const pathname = usePathname();

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setUser(data.user);
          }
        }
      } catch (err) {
        // Fallback gracefully
      }
    }
    loadUser();
  }, []);

  const displayName = user?.name || "Operator";
  const displayEmail = user?.email || "user@aetherflow.dev";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "OP";

  return (
    <aside
      className={cn(
        "relative flex flex-col border-r border-border bg-card/60 backdrop-blur-md transition-all duration-200 select-none z-30 shrink-0",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between px-3.5 border-b border-border/80">
        <Link href="/app" className="flex items-center gap-2.5 overflow-hidden group">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-card border border-border shadow-xs shrink-0 group-hover:border-primary/40 transition-colors">
            <Logomark size={18} />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-xs tracking-tight text-foreground font-sans">
                AetherFlow
              </span>
              <span className="text-[9px] text-muted-foreground uppercase font-mono tracking-wider">
                Control Studio
              </span>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-muted-foreground hover:text-foreground p-1 rounded-md hover:bg-accent transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Quick Create Action in Sidebar */}
      {!collapsed && (
        <div className="px-3 pt-3">
          <Link href="/app/workflows/new">
            <Button
              size="sm"
              className="w-full h-8 justify-start text-xs gap-2 bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 shadow-none"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Workflow</span>
            </Button>
          </Link>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 space-y-0.5 p-2.5 mt-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/app"
              ? pathname === "/app"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors relative",
                isActive
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                )}
              />
              {!collapsed && <span>{item.label}</span>}
              {isActive && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Workspace & User Profile Footer */}
      <div className="border-t border-border/80 p-2.5 space-y-1.5">
        <Link
          href="/app/settings"
          className="flex items-center justify-between p-1.5 rounded-lg hover:bg-accent/40 cursor-pointer transition-colors text-xs"
          title="Account & Workspace Settings"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="h-6 w-6 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center text-[10px] shrink-0">
              {initials}
            </div>
            {!collapsed && (
              <div className="flex flex-col overflow-hidden text-left">
                <span className="text-xs font-medium text-foreground truncate">{displayName}</span>
                <span className="text-[10px] text-muted-foreground truncate">{displayEmail}</span>
              </div>
            )}
          </div>
          {!collapsed && <ChevronsUpDown className="h-3 w-3 text-muted-foreground shrink-0" />}
        </Link>
      </div>
    </aside>
  );
}
