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

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 md:pt-28 md:pb-24">
        {/* Subtle decorative background gradient */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[360px] bg-primary/10 blur-[140px] pointer-events-none rounded-full" />

        <div className="mx-auto max-w-7xl px-6 text-center relative z-10">
          {/* Release Kicker Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3.5 py-1 text-xs font-semibold text-primary mb-6 shadow-xs backdrop-blur-sm">
            <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            <span className="font-mono text-[11px] uppercase tracking-wider">AETHERFLOW ENGINE v1.4</span>
            <span className="text-muted-foreground/60">•</span>
            <span className="text-[11px] text-muted-foreground font-normal">Kahn&apos;s DAG Resolution</span>
          </div>

          {/* Editorial Display Headline */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-[-0.035em] text-foreground max-w-4xl mx-auto leading-[1.08] font-sans">
            Your work, on autopilot.
          </h1>

          <p className="mt-6 text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Convert natural-language instructions into strictly validated acyclic graphs. Connect your APIs, synthesize digests with Google Gemini, and stay in total control.
          </p>

          {/* Action CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/app/workflows/new">
              <Button size="lg" className="h-11 px-7 font-semibold gap-2 shadow-lg hover:shadow-primary/20 transition-all text-xs">
                <Sparkles className="h-4 w-4" />
                <span>Build your first workflow</span>
              </Button>
            </Link>
            <Link href="/app">
              <Button size="lg" variant="outline" className="h-11 px-6 font-semibold gap-2 text-xs">
                <span>Explore Live Workspace</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          {/* Linear-grade Telemetry Specs Strip */}
          <div className="mt-14 max-w-4xl mx-auto border border-border/80 rounded-2xl bg-card/80 backdrop-blur-sm shadow-xs overflow-hidden">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border text-left">
              <div className="p-4 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Workflow className="h-3 w-3 text-primary" />
                  <span>Execution Core</span>
                </div>
                <div className="text-sm font-bold font-mono text-foreground">Topological DAG</div>
                <div className="text-[10px] text-muted-foreground">Kahn&apos;s cycle-proof engine</div>
              </div>

              <div className="p-4 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-purple-500" />
                  <span>AI Synthesis</span>
                </div>
                <div className="text-sm font-bold font-mono text-foreground">Gemini 2.5 Flash</div>
                <div className="text-[10px] text-muted-foreground">Direct REST synthesis</div>
              </div>

              <div className="p-4 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Lock className="h-3 w-3 text-emerald-500" />
                  <span>Zero-Trust Vault</span>
                </div>
                <div className="text-sm font-bold font-mono text-foreground">AES-256-GCM</div>
                <div className="text-[10px] text-muted-foreground">SSRF egress firewall</div>
              </div>

              <div className="p-4 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Activity className="h-3 w-3 text-indigo-500" />
                  <span>Observability</span>
                </div>
                <div className="text-sm font-bold font-mono text-foreground">&lt; 1ms Dispatch</div>
                <div className="text-[10px] text-muted-foreground">Granular step telemetry</div>
              </div>
            </div>
          </div>

          {/* Signature Interactive Centerpiece */}
          <div id="architecture" className="mt-16 mx-auto max-w-4xl text-left">
            <InteractiveWorkflowCenterpiece />
          </div>
        </div>
      </section>

      {/* SECTION 2: ARCHITECTURAL BLUEPRINT (Split Canvas Layout - No generic cards) */}
      <section id="engine" className="py-24 border-t border-border bg-muted/20">
        <div className="mx-auto max-w-7xl px-6 space-y-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-[11px] font-mono font-semibold uppercase text-primary tracking-widest">
                ARCHITECTURAL BLUEPRINT
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
                Engineered with mathematical certainty.
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Most AI wrappers hallucinate completion status. AetherFlow treats your instructions as typed Directed Acyclic Graphs with deterministic state transitions.
              </p>
            </div>
            <Link href="/docs" className="shrink-0">
              <Button variant="outline" size="sm" className="text-xs gap-1.5">
                <span>View Engine Docs</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          {/* Bento Grid: Varied layout patterns (asymmetric, informative, not repeated cards) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Bento Item 1: Kahn's Algorithm Inspector (Span 7) */}
            <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 md:p-8 space-y-5 shadow-xs flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-[10px] font-mono uppercase">
                    Graph Engine
                  </Badge>
                  <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                    Acyclic Guarantee
                  </span>
                </div>
                <h3 className="text-xl font-bold text-foreground">
                  Topological Sort & Cycle Immunity
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Before any step begins, the engine measures node in-degrees and builds an adjacency list using Kahn&apos;s algorithm. If a cyclic feedback loop is attempted, execution halts immediately with an explanatory validation error.
                </p>
              </div>

              {/* Code Canvas Preview */}
              <div className="rounded-xl border border-border/80 bg-muted/40 p-4 font-mono text-[11px] text-foreground overflow-x-auto leading-relaxed">
                <div className="flex items-center justify-between text-muted-foreground pb-2 border-b border-border/50 text-[10px]">
                  <span>lib/workflow/validator.js</span>
                  <span>O(V + E)</span>
                </div>
                <div className="pt-2 text-muted-foreground">// 1. Compute in-degree for all vertices</div>
                <div>nodes.forEach(n =&gt; inDegree.set(n.id, 0));</div>
                <div>edges.forEach(e =&gt; inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1));</div>
                <div className="pt-2 text-muted-foreground">// 2. Enqueue root trigger vertices (inDegree === 0)</div>
                <div className="text-primary font-semibold">const queue = nodes.filter(n =&gt; inDegree.get(n.id) === 0);</div>
                <div className="pt-2 text-muted-foreground">// 3. Verify total processed matches graph cardinality</div>
                <div className="text-emerald-600 dark:text-emerald-400">return sortedOrder.length === nodes.length; // 100% Loop-Free</div>
              </div>
            </div>

            {/* Bento Item 2: SSRF Egress Defense (Span 5) */}
            <div className="lg:col-span-5 rounded-2xl border border-destructive/20 bg-destructive/5 p-6 md:p-8 space-y-5 shadow-xs flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-[10px] font-mono uppercase text-destructive border-destructive/30">
                    Network Defense
                  </Badge>
                  <Lock className="h-4 w-4 text-destructive" />
                </div>
                <h3 className="text-xl font-bold text-foreground">
                  Server-Side Request Forgery Defense
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Every outgoing HTTP request is resolved through an egress guard. Private subnets and cloud metadata endpoints are systematically blocked.
                </p>
              </div>

              <div className="space-y-2 text-[11px] font-mono">
                <div className="flex items-center justify-between p-2 rounded bg-background/80 border border-border">
                  <span className="text-destructive font-semibold">169.254.169.254</span>
                  <Badge variant="destructive" className="text-[9px]">Blocked (AWS/GCP)</Badge>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-background/80 border border-border">
                  <span className="text-destructive font-semibold">127.0.0.1 / localhost</span>
                  <Badge variant="destructive" className="text-[9px]">Blocked (Loopback)</Badge>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-background/80 border border-border">
                  <span className="text-destructive font-semibold">10.0.0.0/8, 192.168.0.0/16</span>
                  <Badge variant="destructive" className="text-[9px]">Blocked (RFC 1918)</Badge>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-emerald-500/10 border border-emerald-500/30">
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">https://api.stripe.com</span>
                  <Badge variant="success" className="text-[9px]">Allowed (Public Egress)</Badge>
                </div>
              </div>
            </div>

            {/* Bento Item 3: Variable Interpolation Engine (Span 6) */}
            <div className="lg:col-span-6 rounded-2xl border border-border bg-card p-6 md:p-8 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-[10px] font-mono uppercase">
                  Data Pipeline
                </Badge>
                <FileCode className="h-4 w-4 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground">
                Handlebar Token Interpolation
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Downstream nodes dynamically reference upstream responses without writing glue code. Deeply nested JSON values and multi-line AI text interpolate safely.
              </p>
              <div className="p-3 rounded-xl bg-muted/40 font-mono text-[11px] space-y-1.5 border border-border/60">
                <div className="text-muted-foreground">// Access upstream JSON response:</div>
                <div className="text-primary font-semibold">&#123;&#123;node-2.output.data.revenue&#125;&#125; &rarr; $42,850.00</div>
                <div className="text-muted-foreground pt-1">// Access preceding Gemini AI markdown report:</div>
                <div className="text-emerald-600 dark:text-emerald-400 font-semibold">&#123;&#123;node-3.output.text&#125;&#125; &rarr; Extracted Digest</div>
              </div>
            </div>

            {/* Bento Item 4: Cryptographic Key Storage (Span 6) */}
            <div className="lg:col-span-6 rounded-2xl border border-border bg-card p-6 md:p-8 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-[10px] font-mono uppercase">
                  Zero Plaintext
                </Badge>
                <KeyRound className="h-4 w-4 text-emerald-500" />
              </div>
              <h3 className="text-lg font-bold text-foreground">
                Authenticated AES-256-GCM Vault
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                All OAuth secrets, bot tokens, and user credentials are encrypted with Galois/Counter Mode authenticated encryption before persisting to disk.
              </p>
              <div className="p-3 rounded-xl bg-muted/40 font-mono text-[11px] space-y-1.5 border border-border/60">
                <div className="text-muted-foreground">// Database persistent format:</div>
                <div className="text-foreground truncate">
                  enc:aes256:7f9a2b8e...e10a:b821f9:tag_49a1c
                </div>
                <div className="text-emerald-600 dark:text-emerald-400 pt-1 flex items-center gap-1.5 text-[10px]">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Never written to logs or transmitted to browser clients</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: STEP-BY-STEP PROGRESSION (Continuous Connected Timeline - Not 3 disjointed cards) */}
      <section className="py-24 border-t border-border">
        <div className="mx-auto max-w-7xl px-6 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] font-mono font-semibold uppercase text-primary tracking-widest">
              END-TO-END WORKFLOW CYCLE
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
              From natural prompt to verifiable execution
            </h2>
            <p className="text-sm text-muted-foreground">
              A continuous, observable pipeline with zero ambiguity at any stage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="relative pl-6 md:pl-0 md:pt-6 border-l md:border-l-0 md:border-t-2 border-primary/30 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
                  PHASE 01
                </span>
                <span className="text-xs font-semibold text-foreground">Describe Instruction</span>
              </div>
              <h3 className="text-base font-bold text-foreground">Natural Language AST Synthesis</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Write what you want in plain English. AetherFlow parses triggers, parameters, and action nodes into a validated JSON AST.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative pl-6 md:pl-0 md:pt-6 border-l md:border-l-0 md:border-t-2 border-primary/60 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
                  PHASE 02
                </span>
                <span className="text-xs font-semibold text-foreground">Visual Canvas Review</span>
              </div>
              <h3 className="text-base font-bold text-foreground">Interactive Node Builder</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Inspect every step on the React Flow canvas. Adjust credentials, drag connections, inject dynamic handlebar tokens, and preview schemas.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative pl-6 md:pl-0 md:pt-6 border-l md:border-l-0 md:border-t-2 border-emerald-500 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10">
                  PHASE 03
                </span>
                <span className="text-xs font-semibold text-foreground">Topological Run & Observability</span>
              </div>
              <h3 className="text-base font-bold text-foreground">Real Delivery & Step Telemetry</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Execute immediately or schedule via cron. Monitor live per-step execution latencies, inspect input/output payloads, and receive emails.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: INTEGRATIONS DIRECTORY TABLE / WALL (Dense, High-Precision View) */}
      <section id="integrations" className="py-24 border-t border-border bg-muted/20">
        <div className="mx-auto max-w-7xl px-6 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-[11px] font-mono font-semibold uppercase text-primary tracking-widest">
                VERIFIED CONNECTORS
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
                Native integrations. Real protocols.
              </h2>
              <p className="text-sm text-muted-foreground">
                Every integration connects through official REST, Bot APIs, or SMTP with hardware-encrypted storage.
              </p>
            </div>
            <Link href="/integrations">
              <Button variant="outline" size="sm" className="text-xs gap-1.5">
                <span>Browse Directory</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          {/* High-Precision Table Strip */}
          <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
            <div className="divide-y divide-border">
              {INTEGRATIONS_LIST.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 text-xs font-bold font-mono">
                      0{idx + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">{item.name}</span>
                        <Badge variant={item.status === "Production" ? "success" : "outline"} className="text-[9px] font-mono">
                          {item.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground shrink-0 pl-11 sm:pl-0">
                    <span className="hidden md:inline px-2 py-0.5 rounded bg-muted/60 text-[10px]">{item.badge}</span>
                    <span className="text-primary text-[11px]">{item.latency}</span>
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

      {/* SECTION 5: TEMPLATES SHOWCASE (Filterable, Visual Grid) */}
      <section id="templates" className="py-24 border-t border-border">
        <div className="mx-auto max-w-7xl px-6 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-[11px] font-mono font-semibold uppercase text-primary tracking-widest">
                STARTING BLUEPRINTS
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
                Production-grade automation templates
              </h2>
              <p className="text-sm text-muted-foreground">
                One-click workflows ready for immediate deployment and scheduling.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {["All", "Reporting", "Productivity", "Sales & Ops", "DevOps"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedTemplateTab(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all shrink-0 ${
                    selectedTemplateTab === cat
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between hover:border-primary/40 hover:shadow-xs transition-all space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {tpl.category}
                    </Badge>
                    <span className="text-[11px] font-mono text-muted-foreground">
                      {tpl.nodes} DAG steps
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-foreground">{tpl.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{tpl.desc}</p>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {tpl.tags.map((t, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md bg-muted/60 text-[10px] font-mono text-muted-foreground">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-border/80 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {tpl.trigger}
                  </span>
                  <Link href="/app/workflows/new">
                    <Button size="sm" className="h-8 text-xs font-medium">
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
      <section className="py-24 border-t border-border bg-muted/20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="rounded-3xl border border-border bg-card p-8 md:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-primary font-mono uppercase">
                <Terminal className="h-4 w-4" />
                <span>Programmatic Execution</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                Trigger workflows via REST with single-line curl commands
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Every workflow in AetherFlow exposes an authenticated HTTP endpoint. Integrate automation directly into GitHub Actions, CI/CD runners, cron daemons, or internal scripts.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <Link href="/docs">
                  <Button size="sm" className="text-xs">
                    Read API Reference
                  </Button>
                </Link>
                <Link href="/app">
                  <Button variant="outline" size="sm" className="text-xs">
                    Generate API Token
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-border/80 bg-background p-5 font-mono text-xs shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-border/60 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>cURL Pipeline Dispatch</span>
                  </span>
                  <button
                    onClick={copyCurl}
                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    {curlCopied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                    <span>{curlCopied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <pre className="text-foreground/90 overflow-x-auto text-[11px] leading-relaxed">
{`curl -X POST https://aetherflow.dev/api/workflows/wf_demo/execute \\
  -H "Authorization: Bearer af_live_sec_key" \\
  -H "Content-Type: application/json" \\
  -d '{"triggerType": "api"}'`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: INTERACTIVE FAQ */}
      <section className="py-24 border-t border-border">
        <div className="mx-auto max-w-4xl px-6 space-y-10">
          <div className="text-center space-y-2">
            <span className="text-[11px] font-mono font-semibold uppercase text-primary tracking-widest">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
              Clear answers to technical questions
            </h2>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {faqs.map((faq, i) => {
              const isOpen = activeFaq === i;
              return (
                <div key={i} className="py-4">
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : i)}
                    className="w-full flex items-center justify-between text-left text-sm font-semibold text-foreground hover:text-primary transition-colors py-1"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 text-muted-foreground ${
                        isOpen ? "rotate-180 text-primary" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed pr-8 animate-in fade-in-50">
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
      <section className="py-20 border-t border-border bg-gradient-to-b from-primary/5 via-card to-card">
        <div className="mx-auto max-w-4xl px-6 text-center space-y-6">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
            <Logomark size={26} className="h-6 w-6" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Experience AetherFlow in your browser right now.
          </h2>
          <p className="text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
            No mock buttons. Real topological graph compilation, real Gemini 2.5 Flash synthesis, and real Resend email delivery.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/app">
              <Button size="lg" className="h-11 px-8 text-xs font-semibold gap-2 shadow-md">
                <span>Launch Control Studio</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/docs">
              <Button size="lg" variant="outline" className="h-11 px-6 text-xs font-semibold">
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