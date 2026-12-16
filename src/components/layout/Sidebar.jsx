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

const NAV_GROUPS = [
  {
    label: "Orchestration",
    items: [
      { label: "Overview", href: "/app", icon: LayoutDashboard },
      { label: "Workflows", href: "/app/workflows", icon: Workflow },
      { label: "Templates", href: "/app/templates", icon: Sparkles },
    ],
  },
  {
    label: "Runtime",
    items: [
      { label: "Executions", href: "/app/executions", icon: History },
      { label: "Schedules", href: "/app/schedules", icon: CalendarClock },
      { label: "Analytics", href: "/app/analytics", icon: BarChart3 },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Integrations", href: "/app/integrations", icon: Puzzle },
      { label: "Settings", href: "/app/settings", icon: Settings },
    ],
  },
];

export function Sidebar({ user: initialUser = null }) {
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState(initialUser);
  const pathname = usePathname();

  useEffect(() => {
    if (initialUser) {
      setUser(initialUser);
      return;
    }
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
        // Ignore network errors
      }
    }
    loadUser();
  }, [initialUser]);

  const displayName = user?.name || "Signed-in User";
  const displayEmail = user?.email || "";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "AF";

  return (
    <aside
      className={cn(
        "relative flex flex-col border-r border-border bg-secondary transition-all duration-200 select-none z-30 shrink-0",
        collapsed ? "w-14" : "w-56"
      )}
    >
      {/* Brand Header */}
      <div className="flex h-12 items-center justify-between px-3 border-b border-border">
        <Link href="/app" className="flex items-center gap-2 overflow-hidden group">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-card border border-border shrink-0 group-hover:border-primary/50 transition-colors">
            <Logomark size={16} />
          </div>
          {!collapsed && (
            <span className="font-semibold text-xs tracking-tight text-foreground font-sans truncate">
              AetherFlow
            </span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-muted-foreground hover:text-foreground p-1 rounded-md hover:bg-accent transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Quick Create Action in Sidebar */}
      {!collapsed && (
        <div className="px-2.5 pt-3 pb-1">
          <Link href="/app/workflows/new">
            <Button
              size="sm"
              className="w-full h-8 justify-center text-xs gap-1.5 font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Workflow</span>
            </Button>
          </Link>
        </div>
      )}

      {/* Grouped Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-4" aria-label="Workspace navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="space-y-0.5">
            {!collapsed && (
              <div className="px-2.5 pb-1 text-[10px] font-mono text-muted-foreground/70">
                {group.label}
              </div>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/app"
                  ? pathname === "/app"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors relative",
                    isActive
                      ? "bg-popover text-foreground"
                      : "text-muted-foreground hover:bg-popover/50 hover:text-foreground",
                    collapsed && "justify-center px-0"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 transition-colors",
                      isActive ? "text-primary" : "text-muted-foreground/75 group-hover:text-foreground"
                    )}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {isActive && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r bg-primary" />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Workspace & User Profile Footer */}
      <div className="border-t border-border p-2">
        <Link
          href="/app/settings"
          className={cn(
            "flex items-center justify-between p-1.5 rounded-md hover:bg-popover cursor-pointer transition-colors text-xs",
            collapsed && "justify-center"
          )}
          title="Account & Workspace Settings"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="h-6 w-6 rounded-md bg-popover border border-border text-primary font-semibold flex items-center justify-center text-[10px] shrink-0">
              {initials}
            </div>
            {!collapsed && (
              <div className="flex flex-col overflow-hidden text-left">
                <span className="text-xs font-medium text-foreground truncate">{displayName}</span>
                {displayEmail && (
                  <span className="text-[10px] text-muted-foreground truncate">{displayEmail}</span>
                )}
              </div>
            )}
          </div>
          {!collapsed && <ChevronsUpDown className="h-3 w-3 text-muted-foreground shrink-0" />}
        </Link>
      </div>
    </aside>
  );
}
