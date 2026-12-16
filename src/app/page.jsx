"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Play,
  Shield,
  Layers,
  Calendar,
  Send,
  Mail,
  MessageSquare,
  Globe,
  ChevronDown,
  Terminal,
  Database,
  Lock,
  Workflow,
  Cpu,
  FileCode,
  ExternalLink,
  ChevronRight,
  Menu,
  X,
  Code2,
  Check,
  Copy,
  Zap,
  Activity,
  Server,
  KeyRound,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { BrandLogo, Logomark } from "@/components/ui/Logomark.jsx";
import { InteractiveWorkflowCenterpiece } from "@/components/marketing/InteractiveWorkflowCenterpiece.jsx";

const INTEGRATIONS_LIST = [
  { name: "Telegram Bot API", category: "Messaging", desc: "Markdown alerts, group dispatches, user commands", status: "Production", badge: "Official Bot API", latency: "42ms" },
  { name: "Google Gemini 2.5", category: "AI & Synthesizer", desc: "Multimodal report drafting, spreadsheet digest", status: "Production", badge: "gemini-2.5-flash", latency: "410ms" },
  { name: "Resend & SMTP", category: "Email Delivery", desc: "Responsive HTML card generation, PDF digests", status: "Production", badge: "TLS / RFC 5321", latency: "115ms" },
  { name: "HTTP REST Gateway", category: "Developer", desc: "SSRF-protected requests with timeout management", status: "Production", badge: "HTTPS Egress", latency: "88ms" },
  { name: "Discord Webhook", category: "Alerts", desc: "Embed formatted channel updates and logs", status: "Production", badge: "Webhook API", latency: "52ms" },
  { name: "Google Sheets", category: "Data Sync", desc: "Tabular data synchronization & row parsing", status: "Configurable", badge: "OAuth 2.0 / v4", latency: "210ms" },
  { name: "Google Drive", category: "Storage", desc: "Automated report archival and CSV exports", status: "Planned", badge: "Drive API v3", latency: "—" },
  { name: "YouTube Data API", category: "Media", desc: "Publish video metadata and track analytics", status: "Planned", badge: "Data API v3", latency: "—" },
];

const TEMPLATES_LIST = [
  {
    id: "tpl-1",
    title: "Weekly Spreadsheet Digest & Alert",
    desc: "Ingests tabular spreadsheet data weekly, synthesizes an executive summary via Gemini, and dispatches formatted email + Telegram alerts.",
    category: "Reporting",
    nodes: 4,
    trigger: "Cron: 0 17 * * 5",
    tags: ["Google Sheets", "Gemini AI", "Email", "Telegram"],
  },
  {
    id: "tpl-2",
    title: "Daily Morning Intelligence Briefing",
    desc: "Triggers every morning at 08:00 UTC, fetches market telemetry, drafts an executive brief with Gemini, and delivers to Telegram.",
    category: "Productivity",
    nodes: 4,
    trigger: "Cron: 0 8 * * *",
    tags: ["HTTP REST", "Gemini AI", "Telegram"],
  },
  {
    id: "tpl-3",
    title: "High-Priority Webhook Lead Routing",
    desc: "Validates incoming webhook leads, filters qualification scores > 70, and delivers immediate alerts to Discord and Slack.",
    category: "Sales & Ops",
    nodes: 3,
    trigger: "Inbound Webhook",
    tags: ["Webhook", "Logic Filter", "Discord"],
  },
  {
    id: "tpl-4",
    title: "SSRF-Protected Health Check & Incident Alert",
    desc: "Monitors mission-critical public APIs with strict egress guards, verifies SSL status, and pushes incident reports on failure.",
    category: "DevOps",
    nodes: 3,
    trigger: "Interval: 5m",
    tags: ["HTTP Guard", "Incident Alert", "Email"],
  },
];

export default function MarketingLandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);
  const [selectedTemplateTab, setSelectedTemplateTab] = useState("All");
  const [curlCopied, setCurlCopied] = useState(false);

  const copyCurl = () => {
    navigator.clipboard.writeText(`curl -X POST https://aetherflow.dev/api/workflows/wf_demo/execute \\
  -H "Authorization: Bearer af_live_sec_key" \\
  -H "Content-Type: application/json" \\
  -d '{"triggerType": "api"}'`);
    setCurlCopied(true);
    setTimeout(() => setCurlCopied(false), 2000);
  };

  const faqs = [
    {
      q: "How does AetherFlow differ from generic AI chatbots?",
      a: "AetherFlow converts natural language into structured, acyclic execution graphs (DAGs) verified with strict schemas. Every step is executed by dedicated background workers with idempotency and real error handling—the AI never hallucinates or pretends an action succeeded when it didn't.",
    },
    {
      q: "Can I inspect and customize the generated workflows?",
      a: "Yes, completely. AetherFlow provides a full visual node builder where you can drag and drop Triggers, Actions, and Logic steps, configure payloads, inspect inputs/outputs, test individual runs, and adjust retry backoffs.",
    },
    {
      q: "How are credentials and API keys stored?",
      a: "All integration tokens, OAuth secrets, and private keys are encrypted at rest using AES-256-GCM authenticated encryption. Keys are never logged in plaintext or exposed to client-side bundles.",
    },
    {
      q: "What security measures prevent Server-Side Request Forgery (SSRF)?",
      a: "Our HTTP action engine validates all target URLs before and after DNS resolution, systematically blocking loopback addresses (127.0.0.1, ::1), cloud metadata services (169.254.169.254), and RFC 1918 private subnets.",
    },
    {
      q: "Can I self-host AetherFlow for internal developer workflows?",
      a: "Yes. AetherFlow is built in standard modern JavaScript with Prisma and SQLite/PostgreSQL support, making it simple to deploy locally or to cloud VPS environments with zero external vendor lock-in.",
    },
  ];

  const filteredTemplates =
    selectedTemplateTab === "All"
      ? TEMPLATES_LIST
      : TEMPLATES_LIST.filter((t) => t.category === selectedTemplateTab);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20 selection:text-primary font-sans antialiased">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 border-b border-border/80 glass-header">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Link href="/" className="transition-opacity hover:opacity-90">
              <BrandLogo />
            </Link>

            <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-muted-foreground">
              <Link href="#architecture" className="hover:text-foreground transition-colors">
                Architecture
              </Link>
              <Link href="#engine" className="hover:text-foreground transition-colors">
                Engine
              </Link>
              <Link href="#integrations" className="hover:text-foreground transition-colors">
                Integrations
              </Link>
              <Link href="#templates" className="hover:text-foreground transition-colors">
                Templates
              </Link>
              <Link href="/docs" className="hover:text-foreground transition-colors">
                Docs
              </Link>
              <Link href="/pricing" className="hover:text-foreground transition-colors">
                Pricing
              </Link>
            </nav>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-xs">
                Sign in
              </Button>
            </Link>
            <Link href="/app">
              <Button size="sm" className="text-xs gap-1.5 shadow-sm font-semibold">
                <span>Open Studio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-muted-foreground hover:text-foreground"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-border bg-card p-6 space-y-4 animate-in fade-in-50">
            <nav className="flex flex-col space-y-3 text-sm font-medium">
              <Link href="#architecture" onClick={() => setMobileMenuOpen(false)}>Architecture</Link>
              <Link href="#engine" onClick={() => setMobileMenuOpen(false)}>Engine</Link>
              <Link href="#integrations" onClick={() => setMobileMenuOpen(false)}>Integrations</Link>
              <Link href="#templates" onClick={() => setMobileMenuOpen(false)}>Templates</Link>
              <Link href="/docs" onClick={() => setMobileMenuOpen(false)}>Documentation</Link>
              <Link href="/pricing" onClick={() => setMobileMenuOpen(false)}>Pricing</Link>
            </nav>
            <div className="pt-4 border-t border-border flex flex-col gap-2">
              <Link href="/login"><Button variant="outline" className="w-full text-xs">Sign In</Button></Link>
              <Link href="/app"><Button className="w-full text-xs">Open Studio</Button></Link>
            </div>
          </div>
        )}
      </header>

      {/* Asymmetric Split Hero Section */}
      <section className="relative pt-12 pb-16 md:pt-16 md:pb-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Editorial Pitch & Spec Table */}
            <div className="lg:col-span-5 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 rounded-md border border-border bg-secondary px-2.5 py-1 text-[11px] font-mono text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-[#35C995]" />
                <span className="text-foreground font-medium">Engine v1.4</span>
                <span className="text-muted-foreground/60">·</span>
                <span>Topological DAG Runtime</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-foreground leading-[1.08] font-sans">
                Deterministic automation from natural language.
              </h1>

              <p className="text-sm text-muted-foreground leading-relaxed max-w-lg">
                Compile plain-English automation specs into cycle-verified Directed Acyclic Graphs. Inspect step payloads on an interactive canvas and execute across encrypted connectors with real-time cancellation.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/app/workflows/new">
                  <Button size="lg" className="h-9 px-5 font-semibold gap-2 text-xs">
                    <span>Open Studio</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
                <Link href="/docs">
                  <Button size="lg" variant="outline" className="h-9 px-4 font-medium gap-2 text-xs">
                    <span>Architecture Docs</span>
                  </Button>
                </Link>
              </div>

              {/* Compact Technical Spec Rows */}
              <div className="border-t border-border pt-5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between font-mono">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Workflow className="h-3.5 w-3.5 text-primary" />
                    <span>Graph Validation</span>
                  </span>
                  <span className="text-foreground">Kahn&apos;s O(V + E) Sort</span>
                </div>
                <div className="flex items-center justify-between font-mono">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 text-[#35C995]" />
                    <span>Credential Vault</span>
                  </span>
                  <span className="text-foreground">AES-256-GCM + SSRF Guard</span>
                </div>
                <div className="flex items-center justify-between font-mono">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5 text-[#45B8D5]" />
                    <span>Run Controls</span>
                  </span>
                  <span className="text-foreground">Test Run &amp; AbortController</span>
                </div>
              </div>
            </div>

            {/* Right Focal Product Demonstration */}
            <div id="architecture" className="lg:col-span-7 text-left">
              <InteractiveWorkflowCenterpiece />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ARCHITECTURAL SPECIFICATION (Asymmetric 2-Pane Split) */}
      <section id="engine" className="py-16 md:py-20 border-t border-border bg-secondary">
        <div className="mx-auto max-w-7xl px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <span className="text-[11px] font-mono text-[#45B8D5]">
                01 / Execution Architecture
              </span>
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
                Verified graphs, zero silent failures.
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Every workflow validates acyclicity before execution, resolves upstream output tokens deterministically, and enforces network egress rules.
              </p>
            </div>
            <Link href="/docs" className="shrink-0">
              <Button variant="outline" size="sm" className="text-xs gap-1.5">
                <span>View Engine Docs</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Pane: Kahn Validator + Token Interpolation */}
            <div className="lg:col-span-7 rounded-lg border border-border bg-card overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-popover/50">
                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <Code2 className="h-3.5 w-3.5 text-primary" />
                  <span>Topological Sort &amp; Token Resolution</span>
                </div>
                <span className="text-[10px] font-mono text-[#35C995]">Acyclic Guarantee</span>
              </div>

              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div className="rounded-md border border-border bg-background p-4 font-mono text-[11px] text-foreground overflow-x-auto leading-relaxed">
                  <div className="flex items-center justify-between text-muted-foreground pb-2 mb-2 border-b border-border text-[10px]">
                    <span>src/lib/workflow/validator.js</span>
                    <span>O(V + E)</span>
                  </div>
                  <div className="text-muted-foreground">// Compute in-degrees and detect circular edges</div>
                  <div>nodes.forEach(n =&gt; inDegree.set(n.id, 0));</div>
                  <div>edges.forEach(e =&gt; inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1));</div>
                  <div className="text-primary pt-1">const queue = nodes.filter(n =&gt; inDegree.get(n.id) === 0);</div>
                  <div className="text-[#35C995]">return visitedCount === nodes.length;</div>
                </div>

                <div className="rounded-md border border-border bg-background p-3.5 font-mono text-[11px] space-y-1">
                  <div className="text-muted-foreground text-[10px]">// Dynamic downstream token interpolation</div>
                  <div className="text-[#45B8D5]">&#123;&#123;node-2.output.data.revenue&#125;&#125; &rarr; <span className="text-foreground">$42,850.00</span></div>
                  <div className="text-primary">&#123;&#123;node-3.output.text&#125;&#125; &rarr; <span className="text-foreground">Synthesized Executive Digest</span></div>
                </div>
              </div>
            </div>

            {/* Right Pane: SSRF Firewall + AES-256-GCM Matrix */}
            <div className="lg:col-span-5 rounded-lg border border-border bg-card overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-popover/50">
                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <Shield className="h-3.5 w-3.5 text-[#F47782]" />
                  <span>Runtime Security Perimeter</span>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground">SSRF + AES-256-GCM</span>
              </div>

              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div className="divide-y divide-border border border-border rounded-md bg-background text-[11px] font-mono overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-[#F47782]">169.254.169.254</span>
                    <Badge variant="destructive" className="text-[9px]">Blocked Metadata</Badge>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-[#F47782]">127.0.0.1 / ::1</span>
                    <Badge variant="destructive" className="text-[9px]">Blocked Loopback</Badge>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-[#F47782]">10.0.0.0/8, 192.168.0.0/16</span>
                    <Badge variant="destructive" className="text-[9px]">Blocked RFC 1918</Badge>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-[#35C995]/5">
                    <span className="text-[#35C995]">https://api.github.com</span>
                    <Badge variant="success" className="text-[9px]">Permitted Egress</Badge>
                  </div>
                </div>

                <div className="rounded-md border border-border bg-background p-3 font-mono text-[10px] space-y-1">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Credential Storage Format</span>
                    <span className="text-[#35C995]">Zero Plaintext</span>
                  </div>
                  <div className="text-foreground truncate">iv(12B):authTag(16B):aes256gcm_ciphertext</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: STEP-BY-STEP PROGRESSION */}
      <section className="py-16 md:py-20 border-t border-border">
        <div className="mx-auto max-w-7xl px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <span className="text-[11px] font-mono text-[#45B8D5]">
                02 / Execution Lifecycle
              </span>
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
                From natural prompt to verifiable execution.
              </h2>
            </div>
            <p className="text-xs text-muted-foreground max-w-sm">
              Explicit draft-by-default safeguards and step-level observability at every stage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border border-border rounded-lg divide-y md:divide-y-0 md:divide-x divide-border bg-card overflow-hidden">
            {/* Step 1 */}
            <div className="p-6 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-primary font-semibold">01 · COMPILE</span>
                <span className="text-muted-foreground text-[10px]">AST Synthesis</span>
              </div>
              <h3 className="text-sm font-semibold text-foreground">Natural Language to DAG</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Parse English instructions into typed trigger, logic, and action nodes validated against strict Zod schemas.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#45B8D5] font-semibold">02 · INSPECT</span>
                <span className="text-muted-foreground text-[10px]">Kahn&apos;s Sort</span>
              </div>
              <h3 className="text-sm font-semibold text-foreground">Visual Graph &amp; Token Wiring</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Review dependencies on the canvas, wire downstream handlebar tokens, and verify zero cycles before saving.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#35C995] font-semibold">03 · EXECUTE</span>
                <span className="text-muted-foreground text-[10px]">Live / Test Run</span>
              </div>
              <h3 className="text-sm font-semibold text-foreground">Telemetry &amp; Abort Controls</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Dry-run safely or execute live with encrypted credentials, per-step latency logs, and in-flight cancellation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: INTEGRATIONS DIRECTORY TABLE */}
      <section id="integrations" className="py-16 md:py-20 border-t border-border bg-secondary">
        <div className="mx-auto max-w-7xl px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono text-[#45B8D5]">
                03 / Connector Protocol Matrix
              </span>
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
                Native integrations, real protocols.
              </h2>
            </div>
            <Link href="/integrations">
              <Button variant="outline" size="sm" className="text-xs gap-1.5">
                <span>Browse Directory</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="rounded-lg border border-border bg-card overflow-hidden">
            <div className="divide-y divide-border">
              {INTEGRATIONS_LIST.map((item, idx) => (
                <div
                  key={idx}
                  className="px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-popover/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono text-muted-foreground w-6 shrink-0">
                      0{idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-medium text-foreground">{item.name}</span>
                        <Badge variant={item.status === "Production" ? "success" : item.status === "Configurable" ? "info" : "outline"} className="text-[9px] font-mono">
                          {item.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground shrink-0 pl-9 sm:pl-0">
                    <span className="hidden md:inline px-2 py-0.5 rounded bg-background border border-border text-[10px]">{item.badge}</span>
                    <span className="text-[#45B8D5] text-[11px] w-12 text-right">{item.latency}</span>
                    <Link href="/app/integrations">
                      <Button variant="ghost" size="sm" className="h-7 text-xs font-sans">
                        Configure &rarr;
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: TEMPLATES SHOWCASE */}
      <section id="templates" className="py-16 md:py-20 border-t border-border">
        <div className="mx-auto max-w-7xl px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono text-[#45B8D5]">
                04 / Starting Blueprints
              </span>
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
                Verified workflow templates.
              </h2>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg border border-border bg-secondary">
              {["All", "Reporting", "Productivity", "Sales & Ops", "DevOps"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedTemplateTab(cat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors shrink-0 ${
                    selectedTemplateTab === cat
                      ? "bg-popover text-foreground border border-border"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-lg border border-border bg-card p-5 flex flex-col justify-between hover:border-primary/45 transition-colors space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {tpl.category}
                    </Badge>
                    <span className="text-[11px] font-mono text-muted-foreground">
                      {tpl.nodes} DAG steps
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-foreground">{tpl.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{tpl.desc}</p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {tpl.tags.map((t, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-secondary border border-border text-[10px] font-mono text-muted-foreground">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between">
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {tpl.trigger}
                  </span>
                  <Link href="/app/workflows/new">
                    <Button size="sm" variant="outline" className="h-7 text-xs font-medium">
                      Load in Studio
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: DEVELOPER REST API / CURL BLOCK */}
      <section className="py-16 md:py-20 border-t border-border bg-secondary">
        <div className="mx-auto max-w-7xl px-6">
          <div className="rounded-lg border border-border bg-card p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-3.5">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#45B8D5] font-mono">
                <Terminal className="h-3.5 w-3.5" />
                <span>Programmatic Trigger API</span>
              </div>
              <h2 className="text-2xl font-semibold text-foreground tracking-tight">
                Dispatch workflows from CI/CD or scripts
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Every workflow exposes a REST execution endpoint with duplicate-run protection and structured JSON step traces.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <Link href="/docs">
                  <Button size="sm" className="text-xs">
                    Read API Reference
                  </Button>
                </Link>
                <Link href="/app">
                  <Button variant="outline" size="sm" className="text-xs">
                    Open Studio
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-lg border border-border bg-background p-4 font-mono text-xs space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-border text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#35C995]" />
                    <span>POST /api/workflows/[id]/run</span>
                  </span>
                  <button
                    onClick={copyCurl}
                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    {curlCopied ? <Check className="h-3 w-3 text-[#35C995]" /> : <Copy className="h-3 w-3" />}
                    <span>{curlCopied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <pre className="text-foreground/90 overflow-x-auto text-[11px] leading-relaxed">
{`curl -X POST https://aetherflow.dev/api/workflows/wf_demo/run \\
  -H "Content-Type: application/json" \\
  -d '{"isSimulation": false}'`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: INTERACTIVE FAQ */}
      <section className="py-16 md:py-20 border-t border-border">
        <div className="mx-auto max-w-4xl px-6 space-y-8">
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono text-[#45B8D5]">
              05 / Technical FAQ
            </span>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Architecture &amp; security questions
            </h2>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {faqs.map((faq, i) => {
              const isOpen = activeFaq === i;
              return (
                <div key={i} className="py-3.5">
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : i)}
                    className="w-full flex items-center justify-between text-left text-xs sm:text-sm font-medium text-foreground hover:text-primary transition-colors py-1"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 text-muted-foreground ${
                        isOpen ? "rotate-180 text-primary" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed pr-8">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 8: FINAL CTA BANNER */}
      <section className="py-20 border-t border-border bg-secondary">
        <div className="mx-auto max-w-4xl px-6 text-center space-y-5">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-card border border-border">
            <Logomark size={24} className="h-6 w-6" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Run deterministic automation in Control Studio.
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
            Topological graph validation, Gemini 2.5 Flash synthesis, AES-256-GCM credential storage, and real-time step telemetry.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/app">
              <Button size="lg" className="h-10 px-6 text-xs font-semibold gap-2">
                <span>Launch Control Studio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href="/docs">
              <Button size="lg" variant="outline" className="h-10 px-5 text-xs font-medium">
                View Documentation
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 bg-background text-xs text-muted-foreground">
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start gap-2">
            <BrandLogo />
            <p className="text-[11px] text-muted-foreground">
              Production-grade AI workflow automation engine.
            </p>
          </div>

          <div className="flex items-center gap-6 text-[11px] font-medium">
            <Link href="#architecture" className="hover:text-foreground">Architecture</Link>
            <Link href="#engine" className="hover:text-foreground">Engine</Link>
            <Link href="#integrations" className="hover:text-foreground">Integrations</Link>
            <Link href="#templates" className="hover:text-foreground">Templates</Link>
            <Link href="/docs" className="hover:text-foreground">Documentation</Link>
            <Link href="/pricing" className="hover:text-foreground">Pricing</Link>
          </div>

          <div className="text-[11px] font-mono text-muted-foreground">
            &copy; {new Date().getFullYear()} AetherFlow. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}