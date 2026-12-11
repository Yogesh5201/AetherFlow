"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Send,
  MessageSquare,
  Mail,
  Globe,
  Layers,
  Youtube,
  ShieldCheck,
  Search,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Lock,
  Cpu,
  Database,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Input } from "@/components/ui/input.jsx";
import { BrandLogo } from "@/components/ui/Logomark.jsx";

const INTEGRATIONS_DIRECTORY = [
  {
    id: "telegram",
    name: "Telegram Bot API",
    category: "Messaging",
    desc: "Instant channel alerts, automated markdown digests, and multi-user chat notifications.",
    icon: Send,
    status: "Production Ready",
    protocol: "Bot API / HTTPS",
    auth: "Bot Token",
    color: "text-sky-500 bg-sky-500/10",
  },
  {
    id: "discord",
    name: "Discord Webhooks",
    category: "Messaging",
    desc: "Rich embed notifications, markdown formatting, and automated server channel dispatches.",
    icon: MessageSquare,
    status: "Production Ready",
    protocol: "Incoming Webhook",
    auth: "Webhook Token",
    color: "text-indigo-500 bg-indigo-500/10",
  },
  {
    id: "email",
    name: "Transactional Email",
    category: "Messaging",
    desc: "Direct Resend API and RFC-compliant SMTP delivery with automated HTML card styling and executive summaries.",
    icon: Mail,
    status: "Production Ready",
    protocol: "Resend / SMTP",
    auth: "API Key / TLS",
    color: "text-amber-500 bg-amber-500/10",
  },
  {
    id: "gemini",
    name: "Google Gemini 2.5 Flash",
    category: "AI & Compute",
    desc: "High-speed multimodal AI text generation, spreadsheet summarization, and sentiment extraction.",
    icon: Sparkles,
    status: "Production Ready",
    protocol: "REST API v1beta",
    auth: "API Key",
    color: "text-purple-500 bg-purple-500/10",
  },
  {
    id: "http",
    name: "HTTP REST Gateway",
    category: "Developer",
    desc: "SSRF-protected outbound HTTP queries with custom headers, JSON body payloads, and retry logic.",
    icon: Globe,
    status: "Production Ready",
    protocol: "HTTPS / REST",
    auth: "Bearer / Basic / Custom",
    color: "text-emerald-500 bg-emerald-500/10",
  },
  {
    id: "sheets",
    name: "Google Sheets",
    category: "Data & Storage",
    desc: "Read tabular spreadsheet rows, sync automated telemetry, and trigger report generation.",
    icon: Layers,
    status: "Configurable",
    protocol: "Sheets API v4",
    auth: "OAuth 2.0 / API",
    color: "text-emerald-600 bg-emerald-600/10",
  },
  {
    id: "drive",
    name: "Google Drive",
    category: "Data & Storage",
    desc: "Secure cloud archiving for generated workflow PDF digests and CSV exports.",
    icon: Database,
    status: "Planned",
    protocol: "Drive API v3",
    auth: "OAuth 2.0",
    color: "text-blue-500 bg-blue-500/10",
  },
  {
    id: "youtube",
    name: "YouTube Data API",
    category: "Developer",
    desc: "Fetch channel video metrics, analyze viewer comments, and publish scheduled metadata updates.",
    icon: Youtube,
    status: "Planned",
    protocol: "YouTube v3",
    auth: "OAuth 2.0",
    color: "text-red-500 bg-red-500/10",
  },
];

const CATEGORIES = ["All", "Messaging", "AI & Compute", "Data & Storage", "Developer"];

export default function PublicIntegrationsPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredIntegrations = INTEGRATIONS_DIRECTORY.filter((item) => {
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="border-b border-border/80 glass-header sticky top-0 z-40 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Link href="/">
              <BrandLogo />
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-muted-foreground">
              <Link href="/features" className="hover:text-foreground transition-colors">
                Features
              </Link>
              <Link href="/integrations" className="text-foreground font-semibold">
                Integrations
              </Link>
              <Link href="/pricing" className="hover:text-foreground transition-colors">
                Pricing
              </Link>
              <Link href="/docs" className="hover:text-foreground transition-colors">
                Documentation
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-xs">
                Sign in
              </Button>
            </Link>
            <Link href="/app">
              <Button size="sm" className="text-xs">
                Open Studio
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Header */}
      <main className="flex-1 py-16 px-6 max-w-7xl mx-auto w-full space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-[11px] font-mono font-semibold uppercase text-primary tracking-widest">
            ECOSYSTEM & CONNECTORS
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight font-sans">
            Integration Directory
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Connect modern APIs, email providers, messaging platforms, and generative AI models with zero plaintext credential exposure.
          </p>
        </div>

        {/* Filter Controls & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-border pb-6">
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 ${
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Filter integrations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 text-xs h-9"
            />
          </div>
        </div>

        {/* Integrations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIntegrations.map((item) => {
            const Icon = item.icon;
            const isReady = item.status === "Production Ready";
            return (
              <div
                key={item.id}
                className="rounded-xl border border-border bg-card p-6 flex flex-col justify-between hover:border-primary/40 hover:shadow-xs transition-all space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${item.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge
                      variant={isReady ? "success" : "outline"}
                      className="text-[10px] font-mono uppercase"
                    >
                      {item.status}
                    </Badge>
                  </div>

                  <div>
                    <h2 className="text-base font-semibold text-foreground">{item.name}</h2>
                    <span className="text-[11px] font-mono text-muted-foreground">{item.category}</span>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-border/60 space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
                    <span>Protocol: {item.protocol}</span>
                    <span>Auth: {item.auth}</span>
                  </div>

                  <Link href="/app/integrations" className="block">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs justify-between group"
                    >
                      <span>Connect in Workspace</span>
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Security & Cryptography Callout */}
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-8 max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 text-foreground font-semibold text-sm">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <span>Cryptographic Credential Storage</span>
            </div>
            <p className="text-xs text-muted-foreground max-w-xl leading-relaxed">
              API tokens and webhooks are encrypted at rest using AES-256-GCM. Outgoing HTTP requests are validated against private IP ranges and loopback metadata services.
            </p>
          </div>
          <Link href="/app/settings/security">
            <Button size="sm" className="text-xs shrink-0 font-medium">
              View Key Security
            </Button>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 bg-muted/20 text-xs text-muted-foreground">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BrandLogo />
            <span className="text-[11px] text-muted-foreground ml-2">
              &copy; {new Date().getFullYear()} AetherFlow. All integrations verified.
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <Link href="/features" className="hover:text-foreground">Features</Link>
            <Link href="/integrations" className="hover:text-foreground">Integrations</Link>
            <Link href="/pricing" className="hover:text-foreground">Pricing</Link>
            <Link href="/docs" className="hover:text-foreground">Docs</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}