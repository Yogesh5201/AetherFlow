"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Calendar,
  Mail,
  Send,
  Globe,
  MessageSquare,
  Copy,
  Check,
  ChevronRight,
  Search,
  Workflow,
  ArrowRight,
  AlertCircle,
  FlaskConical,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Input } from "@/components/ui/input.jsx";

const TEMPLATES = [
  {
    id: "tpl-1",
    title: "YouTube Video Digest & Telegram Dispatch",
    description: "Fetches latest video metadata via YouTube Data API v3, synthesizes a 2-bullet executive takeaway with Gemini AI, and dispatches a formatted markdown message to Telegram.",
    triggerType: "MANUAL",
    category: "Media & Alerts",
    integrations: ["YouTube API v3", "Gemini 2.5 Flash", "Telegram Bot"],
    prerequisites: "YouTube API Key & Telegram Bot Token for Live runs. Can be validated immediately in Test Run Mode without credentials.",
    definition: {
      nodes: [
        { id: "node-1", type: "trigger", position: { x: 80, y: 160 }, data: { label: "Manual Trigger", type: "MANUAL", config: {} } },
        { id: "node-2", type: "action", position: { x: 360, y: 160 }, data: { label: "Fetch YouTube Video Metadata", type: "YOUTUBE_GET_VIDEO", config: { videoId: "dQw4w9WgXcQ" } } },
        { id: "node-3", type: "action", position: { x: 660, y: 160 }, data: { label: "Synthesize Executive Summary (AI)", type: "AI_GENERATE", config: { prompt: "Synthesize this YouTube video metadata into a 2-bullet executive digest: Title: {{node-2.output.videoTitle}}, Views: {{node-2.output.viewCount}}" } } },
        { id: "node-4", type: "action", position: { x: 960, y: 160 }, data: { label: "Send to Telegram Channel", type: "TELEGRAM_MESSAGE", config: { channel: "@daily_briefing", message: "📺 New Video Digest:\n\n{{node-3.output.text}}\n\nWatch here: {{node-2.output.latestVideoUrl}}" } } },
      ],
      edges: [
        { id: "e1-2", source: "node-1", target: "node-2", animated: true },
        { id: "e2-3", source: "node-2", target: "node-3", animated: true },
        { id: "e3-4", source: "node-3", target: "node-4", animated: true },
      ],
    },
  },
  {
    id: "tpl-2",
    title: "GitHub Repo Activity to Discord Digest",
    description: "Queries public repository statistics from GitHub REST API v3, analyzes development momentum via Gemini AI, and posts a rich embed alert to Discord webhook.",
    triggerType: "MANUAL",
    category: "Developer Tools",
    integrations: ["GitHub REST API v3", "Gemini AI", "Discord Webhook"],
    prerequisites: "Works live out of the box for public repositories! Discord Webhook URL required for live Discord alerts (or validate in Test Run).",
    definition: {
      nodes: [
        { id: "node-1", type: "trigger", position: { x: 80, y: 160 }, data: { label: "Manual Trigger", type: "MANUAL", config: {} } },
        { id: "node-2", type: "action", position: { x: 360, y: 160 }, data: { label: "Query GitHub Repository", type: "GITHUB_GET_REPO", config: { owner: "facebook", repo: "react" } } },
        { id: "node-3", type: "action", position: { x: 660, y: 160 }, data: { label: "Analyze Codebase Momentum (AI)", type: "AI_GENERATE", config: { prompt: "Analyze repository momentum for {{node-2.output.fullName}} (Stars: {{node-2.output.stars}}, Open Issues: {{node-2.output.openIssues}}). Provide a 2-sentence developer health pulse." } } },
        { id: "node-4", type: "action", position: { x: 960, y: 160 }, data: { label: "Post Embed to Discord Webhook", type: "DISCORD_MESSAGE", config: { channel: "dev-updates", message: "🚀 **GitHub Pulse: {{node-2.output.fullName}}**\n\n{{node-3.output.text}}\n\nRepo: {{node-2.output.htmlUrl}}" } } },
      ],
      edges: [
        { id: "e1-2", source: "node-1", target: "node-2", animated: true },
        { id: "e2-3", source: "node-2", target: "node-3", animated: true },
        { id: "e3-4", source: "node-3", target: "node-4", animated: true },
      ],
    },
  },
  {
    id: "tpl-3",
    title: "Weekly Automated Digest & Local Sandboxed Backup",
    description: "Runs every Monday at 9:00 AM UTC. Fetches weather and metrics via HTTP, analyzes trends with Gemini AI, writes an isolated backup file, and emails an executive report.",
    triggerType: "SCHEDULED",
    category: "Reporting & Storage",
    integrations: ["Cron Scheduler", "HTTP API", "Gemini AI", "Local Storage", "Resend Email"],
    prerequisites: "Resend API Key in .env for live email dispatch. Writes safely to storage/sandbox/ without filesystem traversal risk.",
    definition: {
      nodes: [
        { id: "node-1", type: "trigger", position: { x: 80, y: 160 }, data: { label: "Every Monday at 9:00 AM", type: "SCHEDULED", config: { cron: "0 9 * * 1", timezone: "UTC" } } },
        { id: "node-2", type: "action", position: { x: 340, y: 160 }, data: { label: "Fetch Weather Telemetry", type: "HTTP_REQUEST", config: { url: "https://api.open-meteo.com/v1/forecast?latitude=40.71&longitude=-74.01&current_weather=true", method: "GET" } } },
        { id: "node-3", type: "action", position: { x: 620, y: 160 }, data: { label: "Synthesize Weekly Digest (AI)", type: "AI_GENERATE", config: { prompt: "Summarize this weekly system telemetry into an executive digest: {{node-2.output.current_weather}}" } } },
        { id: "node-4", type: "action", position: { x: 900, y: 160 }, data: { label: "Backup to Sandbox Storage", type: "LOCAL_FILE_WRITE", config: { filePath: "weekly-digest.json", content: { generatedAt: "{{node-1.output.timestamp}}", summary: "{{node-3.output.text}}" } } } },
        { id: "node-5", type: "action", position: { x: 1180, y: 160 }, data: { label: "Dispatch Email Report", type: "SEND_EMAIL", config: { to: "yk3547074@gmail.com", subject: "AetherFlow Weekly Executive Digest", html: "<p>{{node-3.output.text}}</p>" } } },
      ],
      edges: [
        { id: "e1-2", source: "node-1", target: "node-2", animated: true },
        { id: "e2-3", source: "node-2", target: "node-3", animated: true },
        { id: "e3-4", source: "node-3", target: "node-4", animated: true },
        { id: "e4-5", source: "node-4", target: "node-5", animated: true },
      ],
    },
  },
  {
    id: "tpl-4",
    title: "Lead Qualifier & Discord Alert",
    description: "Listens for customer inbound webhooks, filters qualified leads (score > 70) via in-memory logic node, and notifies sales team on Discord.",
    triggerType: "WEBHOOK",
    category: "Operations",
    integrations: ["Webhook Gateway", "Conditional Filter", "Discord"],
    prerequisites: "Discord webhook URL for live alerts (or validate via Test Run).",
    definition: {
      nodes: [
        { id: "node-1", type: "trigger", position: { x: 100, y: 150 }, data: { label: "Inbound Webhook", type: "WEBHOOK", config: { endpoint: "/api/v1/webhook/leads" } } },
        { id: "node-2", type: "logic", position: { x: 380, y: 150 }, data: { label: "Filter Qualified Leads", type: "FILTER", config: { condition: "payload.score > 70" } } },
        { id: "node-3", type: "action", position: { x: 660, y: 150 }, data: { label: "Alert Team on Discord", type: "DISCORD_MESSAGE", config: { channel: "sales-leads", message: "🔥 High value lead received: {{payload.email}}" } } },
      ],
      edges: [
        { id: "e1-2", source: "node-1", target: "node-2", animated: true },
        { id: "e2-3", source: "node-2", target: "node-3", animated: true },
      ],
    },
  },
];

const CATEGORIES = ["All", "Media & Alerts", "Developer Tools", "Reporting & Storage", "Operations"];

export default function TemplatesPage() {
  const router = useRouter();
  const [cloningId, setCloningId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const handleUseTemplate = async (tpl) => {
    setCloningId(tpl.id);
    try {
      const res = await fetch("/api/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: tpl.title,
          description: tpl.description,
          triggerType: tpl.triggerType,
          definition: tpl.definition,
        }),
      });
      const data = await res.json();
      if (data.workflow) {
        router.push(`/app/workflows/${data.workflow.id}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCloningId(null);
    }
  };

  const filtered = TEMPLATES.filter((tpl) => {
    const matchesCategory = selectedCategory === "All" || tpl.category === selectedCategory;
    const matchesSearch =
      tpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Workflow Blueprint Gallery
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Pre-built automation recipes configured with verified acyclic DAG schemas, typed handlers, and variables.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-60 shrink-0">
          <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search blueprints..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 text-xs h-8"
          />
        </div>
      </div>

      {/* Blueprints Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((tpl) => (
          <div
            key={tpl.id}
            className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between hover:border-primary/40 hover:shadow-xs transition-all space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-[9px] font-mono uppercase">
                  {tpl.category}
                </Badge>
                <span className="text-[10px] font-mono text-muted-foreground">
                  Trigger: {tpl.triggerType}
                </span>
              </div>

              <div>
                <h2 className="text-sm font-bold text-foreground">
                  {tpl.title}
                </h2>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                  {tpl.description}
                </p>
              </div>

              {/* Prerequisites Callout */}
              {tpl.prerequisites && (
                <div className="rounded-lg border border-border/80 bg-muted/30 p-2.5 text-[11px] text-muted-foreground flex items-start gap-2">
                  <AlertCircle className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                  <span className="leading-snug">{tpl.prerequisites}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {tpl.integrations.map((integ, idx) => (
                  <span
                    key={idx}
                    className="rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[10px] text-muted-foreground font-mono"
                  >
                    {integ}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-border/80 flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground font-mono flex items-center gap-1.5">
                <Workflow className="h-3 w-3 text-primary" />
                <span>{tpl.definition.nodes.length} Steps in DAG</span>
              </span>
              <Button
                size="sm"
                onClick={() => handleUseTemplate(tpl)}
                disabled={cloningId === tpl.id}
                className="gap-1.5 text-xs h-8 px-3 font-semibold"
              >
                <Copy className="h-3 w-3" />
                <span>{cloningId === tpl.id ? "Instantiating..." : "Clone into Studio"}</span>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
