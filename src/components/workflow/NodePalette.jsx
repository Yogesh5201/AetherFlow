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
    <div className="w-60 border-r border-border bg-secondary p-3 overflow-y-auto flex flex-col space-y-3.5 select-none shrink-0 font-sans">
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-[#45B8D5]" />
          <span className="font-semibold text-[11px] tracking-tight font-mono text-foreground">
            Node Palette
          </span>
        </div>
        <span className="text-[10px] font-mono text-muted-foreground">Click to add</span>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
        <input
          type="text"
          placeholder="Filter nodes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-md border border-border bg-background pl-7 pr-2.5 py-1.5 text-xs outline-none focus:border-primary placeholder:text-muted-foreground/60 font-mono"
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
              <span className="text-[10px] font-mono font-medium text-muted-foreground block px-0.5">
                {cat.category}
              </span>
              <div className="space-y-1">
                {cat.items.map((item, itemIdx) => {
                  const Icon = item.icon;
                  const accentClass =
                    item.type === "trigger"
                      ? "border-l-[#35C995] text-[#35C995]"
                      : item.type === "logic"
                      ? "border-l-[#F0B45E] text-[#F0B45E]"
                      : "border-l-primary text-primary";
                  return (
                    <button
                      key={itemIdx}
                      type="button"
                      onClick={() => onAddNode(item)}
                      className={`flex w-full items-center gap-2.5 rounded-md border border-border border-l-2 ${accentClass.split(" ")[0]} bg-card p-2 text-left hover:bg-popover hover:border-muted-foreground/40 transition-colors group`}
                    >
                      <div className={`flex h-6 w-6 items-center justify-center rounded bg-secondary ${accentClass.split(" ")[1]} shrink-0`}>
                        <Icon className="h-3 w-3" />
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-xs font-medium text-foreground truncate">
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