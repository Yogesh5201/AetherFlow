"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Layers,
  FileCode,
  Shield,
  Zap,
  Terminal,
  ArrowRight,
  CheckCircle2,
  Copy,
  Check,
  ChevronRight,
  Sparkles,
  ExternalLink,
  Code2,
  Workflow,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { BrandLogo } from "@/components/ui/Logomark.jsx";

export default function DocsPage() {
  const [copiedId, setCopiedId] = useState(null);
  const [activeTab, setActiveTab] = useState("dag");

  const copyCode = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const navSections = [
    { id: "dag", label: "Topological DAG Engine", icon: Layers },
    { id: "tokens", label: "Token Interpolation", icon: FileCode },
    { id: "handlers", label: "Execution Handlers", icon: Terminal },
    { id: "ssrf", label: "SSRF & Network Defense", icon: Shield },
    { id: "api", label: "REST Execution API", icon: Code2 },
  ];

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
              <Link href="/integrations" className="hover:text-foreground transition-colors">
                Integrations
              </Link>
              <Link href="/pricing" className="hover:text-foreground transition-colors">
                Pricing
              </Link>
              <Link href="/docs" className="text-foreground font-semibold">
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

      {/* Main Documentation Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Sticky Left Navigation Sidebar */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24 h-fit space-y-6">
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground font-semibold px-3 mb-2">
                Documentation Index
              </div>
              {navSections.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeTab === sec.id;
                return (
                  <button
                    key={sec.id}
                    onClick={() => {
                      setActiveTab(sec.id);
                      const el = document.getElementById(sec.id);
                      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg transition-all text-left ${
                      isActive
                        ? "bg-primary/10 text-primary font-semibold"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{sec.label}</span>
                    </div>
                    {isActive && <ChevronRight className="h-3.5 w-3.5" />}
                  </button>
                );
              })}
            </div>

            <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 space-y-2.5 text-xs">
              <div className="font-semibold text-foreground flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span>Ready to build?</span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Test the graph executor with real Google Gemini AI synthesis and Resend emails.
              </p>
              <Link href="/app/workflows/new" className="inline-block pt-1">
                <span className="text-[11px] font-medium text-primary hover:underline flex items-center gap-1">
                  Launch Visual Studio &rarr;
                </span>
              </Link>
            </div>
          </aside>

          {/* Main Documentation Content */}
          <main className="lg:col-span-9 space-y-12">
            {/* Header Banner */}
            <div className="space-y-3 border-b border-border pb-8">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[10px] font-mono">
                  v1.4 Production Reference
                </Badge>
                <Badge variant="success" className="text-[10px]">
                  Engine Online
                </Badge>
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground font-sans">
                AetherFlow Technical Architecture
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
                Comprehensive engineering documentation covering topological DAG scheduling, Kahn&apos;s cycle resolution, context variable interpolation, SSRF egress enforcement, and programmatic execution.
              </p>
            </div>

            {/* Section 1: DAG Engine */}
            <section id="dag" className="space-y-4 scroll-mt-24">
              <div className="flex items-center gap-2.5 text-foreground">
                <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <Layers className="h-4 w-4" />
                </div>
                <h2 className="text-xl font-bold tracking-tight">1. Topological DAG Execution Engine</h2>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                AetherFlow models every automation as a finite Directed Acyclic Graph (DAG) <span className="font-mono text-foreground">G = (V, E)</span>, where vertices <span className="font-mono text-foreground">V</span> represent discrete executable steps and directed edges <span className="font-mono text-foreground">E</span> define strict data and execution prerequisites.
              </p>

              <div className="rounded-xl border border-border bg-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-foreground">
                    Kahn&apos;s Algorithm with In-Degree Evaluation
                  </span>
                  <button
                    onClick={() => copyCode("kahn", `// Kahn's Topological Sort Algorithm\nconst inDegree = new Map();\nnodes.forEach(n => inDegree.set(n.id, 0));\nedges.forEach(e => inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1));`)}
                    className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground font-mono"
                  >
                    {copiedId === "kahn" ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedId === "kahn" ? "Copied" : "Copy"}</span>
                  </button>
                </div>

                <div className="bg-muted/40 rounded-lg p-4 font-mono text-[11px] text-foreground overflow-x-auto leading-relaxed border border-border/50">
                  <p className="text-muted-foreground">// 1. Compute in-degree for all vertices in graph</p>
                  <p className="text-primary font-semibold">const inDegree = new Map();</p>
                  <p>nodes.forEach(n =&gt; inDegree.set(n.id, 0));</p>
                  <p>edges.forEach(e =&gt; inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1));</p>
                  <br />
                  <p className="text-muted-foreground">// 2. Initialize queue with 0 in-degree triggers</p>
                  <p>const queue = nodes.filter(n =&gt; inDegree.get(n.id) === 0).map(n =&gt; n.id);</p>
                  <br />
                  <p className="text-muted-foreground">// 3. If processed count &lt; node count, graph contains a cycle</p>
                  <p className="text-destructive font-semibold">if (sortedOrder.length !== nodes.length) throw new Error(&quot;Workflow contains cyclic loop&quot;);</p>
                </div>

                <div className="rounded-lg bg-primary/5 border border-primary/15 p-3 text-[11px] text-muted-foreground flex items-start gap-2">
                  <Shield className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-foreground">Cycle Immunity:</strong> Any cyclic connection configured in the visual canvas is caught in sub-millisecond pre-flight validation before entering execution queues.
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Token Interpolation */}
            <section id="tokens" className="space-y-4 scroll-mt-24">
              <div className="flex items-center gap-2.5 text-foreground">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <FileCode className="h-4 w-4" />
                </div>
                <h2 className="text-xl font-bold tracking-tight">2. Dynamic Variable Token Interpolation</h2>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Step inputs allow downstream steps to reference intermediate output artifacts generated by upstream nodes using handlebar notation: <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-foreground">&#123;&#123;nodeId.output.path&#125;&#125;</code>.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-semibold">
                    HTTP Response Resolution
                  </span>
                  <div className="bg-muted/50 p-2.5 rounded font-mono text-[11px] text-foreground">
                    &#123;&#123;node-2.output.data.marketPrice&#125;&#125;
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Traverses JSON payloads returned by REST endpoints and resolves nested properties safely with optional chaining.
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-semibold">
                    AI Synthesis Resolution
                  </span>
                  <div className="bg-muted/50 p-2.5 rounded font-mono text-[11px] text-foreground">
                    &#123;&#123;node-3.output.text&#125;&#125;
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Automatically injects multi-line Gemini synthesized markdown reports into downstream email and telegram action bodies.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 3: Execution Handlers */}
            <section id="handlers" className="space-y-4 scroll-mt-24">
              <div className="flex items-center gap-2.5 text-foreground">
                <div className="h-8 w-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Terminal className="h-4 w-4" />
                </div>
                <h2 className="text-xl font-bold tracking-tight">3. Integrated Action Handlers</h2>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Each action type in AetherFlow is isolated into a discrete, deterministic handler module with standardized telemetry, input validation, and sanitized output formats.
              </p>

              <div className="rounded-xl border border-border bg-card divide-y divide-border overflow-hidden">
                <div className="p-4 flex items-start gap-4">
                  <div className="h-7 w-7 rounded bg-primary/10 text-primary flex items-center justify-center shrink-0 text-xs font-mono font-bold">
                    AI
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-foreground">Google Gemini 2.5 Flash Synthesizer</div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Connects directly to the Google Generative Language REST endpoint (<code className="font-mono">gemini-2.5-flash</code>) with fallback to deterministic local analytical synthesis if an API key is not supplied.
                    </p>
                  </div>
                </div>

                <div className="p-4 flex items-start gap-4">
                  <div className="h-7 w-7 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 text-xs font-mono font-bold">
                    RES
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-foreground">Email Dispatcher (Resend & SMTP)</div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Supports direct Resend API transactional delivery and RFC 5321 SMTP. Markdown synthesis is parsed into responsive, styled HTML cards with list wrapping and readable typography.
                    </p>
                  </div>
                </div>

                <div className="p-4 flex items-start gap-4">
                  <div className="h-7 w-7 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 text-xs font-mono font-bold">
                    TG
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-foreground">Telegram Bot Delivery</div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Delivers markdown-formatted alerts and summaries directly to specified chat IDs using the official Telegram Bot API with token validation.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 4: SSRF & Security */}
            <section id="ssrf" className="space-y-4 scroll-mt-24">
              <div className="flex items-center gap-2.5 text-foreground">
                <div className="h-8 w-8 rounded-lg bg-destructive/10 text-destructive flex items-center justify-center">
                  <Shield className="h-4 w-4" />
                </div>
                <h2 className="text-xl font-bold tracking-tight">4. Server-Side Request Forgery (SSRF) Defense</h2>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                HTTP action nodes run on strict egress isolation. All outgoing URLs are parsed and inspected to prevent attackers from querying internal cloud infrastructure or network metadata.
              </p>

              <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 space-y-3">
                <div className="text-xs font-semibold text-foreground flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5 text-destructive" />
                  <span>Enforced Network Blacklist</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono text-muted-foreground">
                  <div className="bg-background/80 p-2 rounded border border-border">
                    <span className="text-destructive font-bold">127.0.0.1</span> / localhost / ::1
                  </div>
                  <div className="bg-background/80 p-2 rounded border border-border">
                    <span className="text-destructive font-bold">169.254.169.254</span> (Cloud Metadata)
                  </div>
                  <div className="bg-background/80 p-2 rounded border border-border">
                    <span className="text-destructive font-bold">10.0.0.0/8</span> (RFC 1918 Private)
                  </div>
                  <div className="bg-background/80 p-2 rounded border border-border">
                    <span className="text-destructive font-bold">192.168.0.0/16</span> (Home / LAN Subnet)
                  </div>
                </div>
              </div>
            </section>

            {/* Section 5: REST Execution API */}
            <section id="api" className="space-y-4 scroll-mt-24">
              <div className="flex items-center gap-2.5 text-foreground">
                <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <Code2 className="h-4 w-4" />
                </div>
                <h2 className="text-xl font-bold tracking-tight">5. Programmatic Execution Endpoint</h2>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Trigger any configured workflow over authenticated HTTP POST requests.
              </p>

              <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      POST
                    </span>
                    <span className="font-mono text-xs text-foreground">
                      /api/workflows/&#123;id&#125;/execute
                    </span>
                  </div>
                  <button
                    onClick={() => copyCode("curl", `curl -X POST https://aetherflow.dev/api/workflows/demo-wf-1/execute \\\n  -H "Content-Type: application/json" \\\n  -d '{"triggerType": "api"}'`)}
                    className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground font-mono"
                  >
                    {copiedId === "curl" ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedId === "curl" ? "Copied" : "Copy cURL"}</span>
                  </button>
                </div>

                <div className="bg-muted/40 rounded-lg p-3 font-mono text-[11px] text-foreground overflow-x-auto leading-relaxed border border-border/50">
                  <p className="text-muted-foreground"># Trigger execution via command line</p>
                  <p>curl -X POST https://aetherflow.dev/api/workflows/demo-wf-1/execute \</p>
                  <p>&nbsp;&nbsp;-H &quot;Content-Type: application/json&quot; \</p>
                  <p>&nbsp;&nbsp;-d &apos;&#123;&quot;triggerType&quot;: &quot;api&quot;&#125;&apos;</p>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-8 bg-muted/20 text-xs text-muted-foreground">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BrandLogo />
            <span className="text-[11px] text-muted-foreground ml-2">
              &copy; {new Date().getFullYear()} AetherFlow. Production-Grade Automation.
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