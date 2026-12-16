"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Sun,
  Moon,
  Bell,
  LogOut,
  Slash,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  X,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";

const NOTIFICATIONS = [
  {
    id: 1,
    title: "DAG Execution Engine Online",
    desc: "Kahn's topological scheduler initialized with sub-millisecond in-degree resolution.",
    time: "Active",
    icon: CheckCircle2,
    color: "text-emerald-500",
  },
  {
    id: 2,
    title: "SSRF Network Guard Enforced",
    desc: "Private IP subnets and cloud metadata (169.254.169.254) egress blocked.",
    time: "Active",
    icon: ShieldCheck,
    color: "text-primary",
  },
  {
    id: 3,
    title: "Google Gemini 2.5 Flash Ready",
    desc: "Direct REST endpoint connected for automated executive digest synthesis.",
    time: "Configured",
    icon: Sparkles,
    color: "text-purple-500",
  },
];

export function Topbar({ onOpenCommandPalette }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
  const notifRef = useRef(null);

  const handleLogout = async () => {
    await fetch("/api/auth/me", { method: "POST" });
    router.push("/login");
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Build breadcrumbs from pathname
  const pathParts = pathname.split("/").filter(Boolean);
  const isUuid = (segment) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(segment);

  return (
    <header className="flex h-14 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 sm:px-6 backdrop-blur-sm sticky top-0 z-20">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground select-none min-w-0 overflow-hidden">
        <span
          className="hover:text-foreground transition-colors cursor-pointer font-medium whitespace-nowrap shrink-0"
          onClick={() => router.push("/app")}
        >
          AetherFlow
        </span>
        {pathParts.map((part, index) => {
          const uuidSegment = isUuid(part);
          const displayLabel = uuidSegment ? `${part.slice(0, 8)}…` : part;
          return (
            <div key={index} className="flex items-center gap-1.5 min-w-0">
              <Slash className="h-3 w-3 text-[#696F7C] shrink-0" />
              <span
                title={part}
                className={
                  index === pathParts.length - 1
                    ? `font-medium text-foreground whitespace-nowrap ${uuidSegment ? "font-mono text-[11px]" : "capitalize"}`
                    : `hover:text-foreground transition-colors cursor-pointer whitespace-nowrap ${uuidSegment ? "font-mono text-[11px]" : "capitalize"}`
                }
                onClick={() => {
                  const target = "/" + pathParts.slice(0, index + 1).join("/");
                  router.push(target);
                }}
              >
                {displayLabel}
              </span>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Workspace Pill */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border bg-secondary text-muted-foreground text-[11px] font-mono whitespace-nowrap shrink-0">
          <span className="h-1.5 w-1.5 rounded-full bg-[#38B98A]" />
          <span>Engineering Workspace</span>
        </div>

        {/* Command Palette Trigger */}
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 rounded-lg border border-border bg-secondary px-2.5 py-1.5 text-xs text-muted-foreground hover:border-[#3A3E4A] hover:text-foreground transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">Commands & search...</span>
          <kbd className="pointer-events-none rounded border border-border bg-card px-1.5 py-0.5 text-[9px] font-mono text-[#696F7C]">
            ⌘K
          </kbd>
        </button>

        {/* Theme Switcher */}
        <Button
          variant="ghost"
          size="iconSm"
          onClick={toggleTheme}
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          title="Toggle color theme"
        >
          {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </Button>

        {/* Notifications Popover Container */}
        <div className="relative" ref={notifRef}>
          <Button
            variant="ghost"
            size="iconSm"
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setHasUnread(false);
            }}
            className="h-8 w-8 text-muted-foreground hover:text-foreground relative"
            title="System Telemetry & Notifications"
          >
            <Bell className="h-3.5 w-3.5" />
            {hasUnread && (
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            )}
          </Button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-border bg-card p-4 shadow-xl z-50 text-xs space-y-3 animate-in fade-in-0 zoom-in-95">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <span className="font-semibold text-foreground">System Telemetry</span>
                <Badge variant="outline" className="text-[9px] font-mono">
                  Engine v1.4
                </Badge>
              </div>

              <div className="space-y-2.5">
                {NOTIFICATIONS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.id} className="p-2 rounded-lg border border-border/60 bg-muted/30 space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-semibold text-foreground">
                          <Icon className={`h-3.5 w-3.5 ${item.color}`} />
                          <span>{item.title}</span>
                        </div>
                        <span className="text-[9px] font-mono text-muted-foreground">{item.time}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed pl-5">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-border flex items-center justify-between text-[11px]">
                <Link
                  href="/app/executions"
                  onClick={() => setNotificationsOpen(false)}
                  className="text-primary hover:underline font-medium"
                >
                  View Execution Log &rarr;
                </Link>
                <button
                  onClick={() => setNotificationsOpen(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="h-3.5 w-[1px] bg-border mx-0.5" />

        {/* Logout */}
        <Button
          variant="ghost"
          size="iconSm"
          onClick={handleLogout}
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          title="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" />
        </Button>
      </div>
    </header>
  );
}