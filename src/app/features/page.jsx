"use client";

import Link from "next/link";
import {
  Sparkles,
  Workflow,
  Shield,
  Calendar,
  ArrowRight,
  CheckCircle2,
  Terminal,
  Database,
  Clock,
  Layers,
  Lock,
  FileCode,
  Activity,
  Cpu,
  KeyRound,
  ExternalLink,
  ChevronRight,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { BrandLogo } from "@/components/ui/Logomark.jsx";

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/20 selection:text-primary">
      {/* Top Navbar */}
      <header className="border-b border-border/80 glass-header sticky top-0 z-40 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Link href="/">
              <BrandLogo />
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-muted-foreground">
              <Link href="/features" className="text-foreground font-semibold">
                Features
              </Link>
              <Link href="/integrations" className="hover:text-foreground transition-colors">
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
              <Button size="sm" className="text-xs font-semibold">
                Open Studio
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-16 px-6 max-w-7xl mx-auto space-y-24 w-full">
        {/* Editorial Hero */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1 text-xs font-semibold text-primary">
            <Cpu className="h-3.5 w-3.5 text-primary" />
            <span className="font-mono text-[11px] uppercase tracking-wider">ENGINEERING SPECIFICATION</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground font-sans">
            Built for certainty, not guesses.
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            A comprehensive overview of AetherFlow&apos;s topological execution runtime, cryptographic credential storage, egress firewalling, and AI synthesis pipelines.
          </p>
        </div>

        {/* Feature 1: The Topological Graph Runtime (Split Architectural Display) */}
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-primary/10 text-primary flex items-center justify-center font-mono text-xs font-bold">
              01
            </div>
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">
              GRAPH RUNTIME
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                Topological scheduling with Kahn&apos;s algorithm
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Rather than executing nodes sequentially or recursively, AetherFlow evaluates in-degrees across all vertices. Nodes with zero unresolved dependencies execute in deterministic topological order.
              </p>
              <ul className="space-y-2.5 text-xs text-muted-foreground pt-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Zero recursive stack overflows:</strong> In-degree queues eliminate unbounded recursion.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Instant cycle detection:</strong> Any cyclic dependency configured on the canvas is rejected prior to execution.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Isolated step execution state:</strong> Individual steps store timestamped inputs, outputs, and durations.</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 shadow-sm font-mono text-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border text-muted-foreground text-[11px]">
                <span className="flex items-center gap-2">
                  <Workflow className="h-3.5 w-3.5 text-primary" />
                  <span>Topological Sort Adjacency Graph</span>
                </span>
                <Badge variant="outline" className="text-[9px]">Verified Acyclic</Badge>
              </div>

              <div className="space-y-2 text-[11px]">
                <div className="p-3 rounded-lg bg-muted/40 flex items-center justify-between border border-border/50">
                  <span className="text-foreground">TriggerNode (node-1)</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">in-degree: 0 &rarr; Execution Root</span>
                </div>
                <div className="p-3 rounded-lg bg-muted/40 flex items-center justify-between border border-border/50">
                  <span className="text-foreground">HttpRequestNode (node-2)</span>
                  <span className="text-primary font-semibold">in-degree: 1 &rarr; Resolves after node-1</span>
                </div>
                <div className="p-3 rounded-lg bg-muted/40 flex items-center justify-between border border-border/50">
                  <span className="text-foreground">AiSynthesisNode (node-3)</span>
                  <span className="text-primary font-semibold">in-degree: 1 &rarr; Resolves after node-2</span>
                </div>
                <div className="p-3 rounded-lg bg-muted/40 flex items-center justify-between border border-border/50">
                  <span className="text-foreground">EmailDispatcherNode (node-4)</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">in-degree: 1 &rarr; Terminal Delivery</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature 2: Zero-Trust Security & SSRF Defense (Split Terminal) */}
        <section className="space-y-6 pt-12 border-t border-border">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-primary/10 text-primary flex items-center justify-center font-mono text-xs font-bold">
              02
            </div>
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">
              SECURITY & EGRESS DEFENSE
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 rounded-2xl border border-destructive/20 bg-destructive/5 p-6 shadow-sm font-mono text-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border/80 text-muted-foreground text-[11px]">
                <span className="flex items-center gap-2">
                  <Shield className="h-3.5 w-3.5 text-destructive" />
                  <span>Outbound Egress Security Policy</span>
                </span>
                <Badge variant="destructive" className="text-[9px]">ENFORCED</Badge>
              </div>

              <div className="space-y-2 text-[11px]">
                <div className="p-2.5 rounded bg-background/90 border border-border flex items-center justify-between">
                  <div>
                    <span className="text-destructive font-bold">BLOCKED:</span>
                    <span className="text-foreground ml-2">169.254.169.254 (Cloud Metadata)</span>
                  </div>
                  <span className="text-muted-foreground text-[10px]">AWS / GCP / Azure</span>
                </div>
                <div className="p-2.5 rounded bg-background/90 border border-border flex items-center justify-between">
                  <div>
                    <span className="text-destructive font-bold">BLOCKED:</span>
                    <span className="text-foreground ml-2">127.0.0.1, ::1 (Local Loopback)</span>
                  </div>
                  <span className="text-muted-foreground text-[10px]">Host Protection</span>
                </div>
                <div className="p-2.5 rounded bg-background/90 border border-border flex items-center justify-between">
                  <div>
                    <span className="text-destructive font-bold">BLOCKED:</span>
                    <span className="text-foreground ml-2">10.0.0.0/8, 192.168.0.0/16</span>
                  </div>
                  <span className="text-muted-foreground text-[10px]">RFC 1918 Private LAN</span>
                </div>
                <div className="p-2.5 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                  <div>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">PERMITTED:</span>
                    <span className="text-foreground ml-2">https://api.resend.com, https://api.telegram.org</span>
                  </div>
                  <span className="text-emerald-600 dark:text-emerald-400 text-[10px]">Public HTTPS</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                Server-Side Request Forgery Defense & AES-256 Vault
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Automation platforms frequently suffer from SSRF vulnerabilities where untrusted webhooks trick internal workers into querying cloud metadata endpoints. AetherFlow permanently denies egress to all internal and private ranges.
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Furthermore, all integration tokens, webhooks, and private API credentials are encrypted with hardware-grade AES-256-GCM. Plaintext credentials are never written to database tables or logs.
              </p>
            </div>
          </div>
        </section>

        {/* Feature 3: Google Gemini Multimodal Synthesis */}
        <section className="space-y-6 pt-12 border-t border-border">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-primary/10 text-primary flex items-center justify-center font-mono text-xs font-bold">
              03
            </div>
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">
              INTELLIGENT SYNTHESIS
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                Google Gemini 2.5 Flash report compiler
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Raw data is rarely usable without human comprehension. AetherFlow connects natively to Google Gemini 2.5 Flash to transform spreadsheets, balance sheets, and JSON API responses into polished markdown briefings.
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                If an API key is not supplied, our deterministic analytical engine provides instant fallback summarization so execution never fails silently.
              </p>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border text-xs">
                <span className="font-semibold text-foreground flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-purple-500" />
                  <span>Synthesized Executive Digest</span>
                </span>
                <Badge variant="success" className="text-[10px] font-mono">gemini-2.5-flash</Badge>
              </div>

              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs space-y-2 leading-relaxed">
                <div className="font-semibold text-foreground">Weekly Revenue Digest — Leadership Briefing</div>
                <ul className="space-y-1.5 text-muted-foreground text-[11px]">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    <span><strong>Gross Revenue:</strong> $42,850.20 (+14.2% week-over-week)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    <span><strong>New Subscriptions:</strong> 18 enterprise tier conversions recorded</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    <span><strong>Action Target:</strong> Ready for automated Telegram dispatch and Resend email delivery</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Feature 4: High-Precision Observability Strip */}
        <section className="space-y-6 pt-12 border-t border-border">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] font-mono font-semibold uppercase text-primary tracking-widest">
              OBSERVABILITY & AUDIT
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              Sub-millisecond step tracing and audit logs
            </h2>
            <p className="text-xs text-muted-foreground">
              Every workflow run records exact start timestamps, wall-clock durations, input parameters, and sanitized output payloads in SQLite.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border">
              <div className="p-6 space-y-1">
                <div className="text-[10px] font-mono uppercase text-muted-foreground">Timing Precision</div>
                <div className="text-xl font-bold font-mono text-foreground">Wall-Clock ms</div>
                <p className="text-[11px] text-muted-foreground">Nanosecond benchmarked step profiling</p>
              </div>
              <div className="p-6 space-y-1">
                <div className="text-[10px] font-mono uppercase text-muted-foreground">Audit Attribution</div>
                <div className="text-xl font-bold font-mono text-foreground">User & IP Signed</div>
                <p className="text-[11px] text-muted-foreground">Every mutation tracked in audit logs</p>
              </div>
              <div className="p-6 space-y-1">
                <div className="text-[10px] font-mono uppercase text-muted-foreground">Failure Immunity</div>
                <div className="text-xl font-bold font-mono text-foreground">Bounded Retries</div>
                <p className="text-[11px] text-muted-foreground">Exponential backoff on transient 5xx errors</p>
              </div>
              <div className="p-6 space-y-1">
                <div className="text-[10px] font-mono uppercase text-muted-foreground">API Egress</div>
                <div className="text-xl font-bold font-mono text-foreground">Zero Plaintext</div>
                <p className="text-[11px] text-muted-foreground">Sanitized logs prevent token leakage</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <div className="rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/5 via-card to-card p-8 text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-xl font-bold text-foreground">Experience AetherFlow Studio</h2>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Test the live visual builder and execution pipeline right from your browser.
          </p>
          <Link href="/app/workflows/new" className="inline-block">
            <Button size="lg" className="h-10 text-xs font-semibold gap-2">
              <span>Launch Studio</span>
              <ArrowRight className="h-3.5 w-3.5" />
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
              &copy; {new Date().getFullYear()} AetherFlow. Designed for scale.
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