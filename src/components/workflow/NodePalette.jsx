"use client";

import { useState } from "react";
import {
  Play,
  Calendar,
  Webhook,
  Globe,
  Mail,
  Send,
  Sparkles,
  MessageSquare,
  Monitor,
  GitBranch,
  Filter,
  Clock,
  Layers,
  Search,
  Youtube,
  Github,
  HardDrive,
} from "lucide-react";

const PALETTE_ITEMS = [
  {
    category: "Triggers",
    items: [
      { type: "trigger", subtype: "MANUAL", label: "Manual Trigger", icon: Play, desc: "On-demand execution" },
      { type: "trigger", subtype: "SCHEDULED", label: "Schedule Trigger", icon: Calendar, desc: "Timezone-aware cron run" },
      { type: "trigger", subtype: "WEBHOOK", label: "Inbound Webhook", icon: Webhook, desc: "Listen for external POST payload" },
    ],
  },
  {
    category: "Integrations & APIs",
    items: [
      { type: "action", subtype: "YOUTUBE_LIST_UPLOADS", label: "YouTube Uploads", icon: Youtube, desc: "Latest channel videos" },
      { type: "action", subtype: "YOUTUBE_GET_VIDEO", label: "YouTube Video Info", icon: Youtube, desc: "Metadata & stats by ID" },
      { type: "action", subtype: "GITHUB_GET_REPO", label: "GitHub Repository", icon: Github, desc: "Stars, forks, issues" },
      { type: "action", subtype: "GITHUB_GET_ISSUES", label: "GitHub Issues", icon: Github, desc: "List open repo issues" },
      { type: "action", subtype: "LOCAL_FILE_READ", label: "Read Sandboxed File", icon: HardDrive, desc: "Read CSV/JSON from storage" },
      { type: "action", subtype: "LOCAL_FILE_WRITE", label: "Write Sandboxed File", icon: HardDrive, desc: "Safe write to sandbox" },
      { type: "action", subtype: "HTTP_REQUEST", label: "HTTP Request", icon: Globe, desc: "Safe API call with SSRF guard" },
      { type: "action", subtype: "AI_GENERATE", label: "AI Synthesizer", icon: Sparkles, desc: "Gemini 2.5 Flash synthesis" },
    ],
  },
  {
    category: "Messaging & Alerts",
    items: [
      { type: "action", subtype: "TELEGRAM_MESSAGE", label: "Telegram Message", icon: Send, desc: "Deliver to chat or channel" },
      { type: "action", subtype: "DISCORD_MESSAGE", label: "Discord Webhook", icon: MessageSquare, desc: "Post rich embed message" },
      { type: "action", subtype: "SLACK_MESSAGE", label: "Slack Notification", icon: MessageSquare, desc: "Post to Slack webhook" },
      { type: "action", subtype: "SEND_EMAIL", label: "Send Email Report", icon: Mail, desc: "SMTP / Resend HTML card" },
    ],
  },
  {
    category: "Logic & Flow",
    items: [
      { type: "logic", subtype: "FILTER", label: "Data Filter", icon: Filter, desc: "Filter items by rule" },
      { type: "logic", subtype: "DELAY", label: "Execution Delay", icon: Clock, desc: "Pause flow for duration" },
      { type: "logic", subtype: "CONDITION", label: "Branch Condition", icon: GitBranch, desc: "Boolean condition router" },
    ],
  },
];

export function NodePalette({ onAddNode }) {
  const [search, setSearch] = useState("");

  const filteredCategories = PALETTE_ITEMS.map((cat) => ({
    ...cat,
    items: cat.items.filter(
      (item) =>
        item.label.toLowerCase().includes(search.toLowerCase()) ||
        item.desc.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((cat) => cat.items.length > 0);

  return (
    <div className="w-64 border-r border-border bg-card/60 backdrop-blur-md p-3.5 overflow-y-auto flex flex-col space-y-4 select-none shrink-0 font-sans">
      <div className="flex items-center justify-between pb-2 border-b border-border/70">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-primary" />
          <span className="font-semibold text-xs tracking-tight uppercase font-mono text-foreground">
            Node Palette
          </span>
        </div>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-3 w-3 text-muted-foreground" />
        <input
          type="text"
          placeholder="Filter nodes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-md border border-input bg-background/80 pl-7 pr-2.5 py-1 text-xs outline-none focus:border-primary placeholder:text-muted-foreground font-mono"
        />
      </div>

      {/* Categories */}
      <div className="space-y-4">
        {filteredCategories.length === 0 ? (
          <div className="text-[11px] text-muted-foreground py-4 text-center">
            No nodes matching &ldquo;{search}&rdquo;
          </div>
        ) : (
          filteredCategories.map((cat, idx) => (
            <div key={idx} className="space-y-1.5">
              <span className="text-[10px] font-mono font-semibold tracking-wider text-muted-foreground uppercase">
                {cat.category}
              </span>
              <div className="space-y-1">
                {cat.items.map((item, itemIdx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={itemIdx}
                      type="button"
                      onClick={() => onAddNode(item)}
                      className="flex w-full items-center gap-2.5 rounded-lg border border-border bg-card p-2 text-left hover:border-primary/50 hover:bg-accent/50 transition-all group shadow-2xs"
                    >
                      <div className="flex h-6 w-6 items-center justify-center rounded bg-muted/70 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors shrink-0">
                        <Icon className="h-3 w-3" />
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-xs font-semibold text-foreground truncate">
                          {item.label}
                        </span>
                        <span className="text-[10px] text-muted-foreground truncate font-sans">
                          {item.desc}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}