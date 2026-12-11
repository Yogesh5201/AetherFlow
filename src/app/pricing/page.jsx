"use client";

import Link from "next/link";
import { Check, ArrowRight, Sparkles, HelpCircle, Shield, Zap, Layers } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Card } from "@/components/ui/card.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { BrandLogo } from "@/components/ui/Logomark.jsx";

const COMPARISON_ROWS = [
  { feature: "Topological DAG Execution", dev: "Unlimited local", pro: "Unlimited cloud" },
  { feature: "Kahn's Cycle-Proof Validator", dev: "Included (< 1ms)", pro: "Included (< 1ms)" },
  { feature: "Google Gemini 2.5 Flash AI", dev: "BYO API Key", pro: "Managed quota included" },
  { feature: "SSRF Outbound Egress Guard", dev: "Enforced", pro: "Enforced + Custom rules" },
  { feature: "AES-256-GCM Credential Storage", dev: "Active", pro: "Active (Hardware KMS)" },
  { feature: "Email Delivery (Resend / SMTP)", dev: "Active", pro: "Dedicated IP pools" },
  { feature: "Telegram & Discord Webhooks", dev: "Unlimited", pro: "Unlimited" },
  { feature: "Schedule Frequency", dev: "5-minute minimum", pro: "1-minute real-time" },
  { feature: "Step Duration Telemetry", dev: "30-day retention", pro: "1-year audit logs" },
  { feature: "REST Execution API Endpoint", dev: "Included", pro: "High-throughput API" },
];

export default function PricingPage() {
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
              <Link href="/features" className="hover:text-foreground transition-colors">
                Features
              </Link>
              <Link href="/integrations" className="hover:text-foreground transition-colors">
                Integrations
              </Link>
              <Link href="/pricing" className="text-foreground font-semibold">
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
      <main className="flex-1 py-16 px-6 max-w-5xl mx-auto space-y-16 w-full">
        {/* Editorial Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-[11px] font-mono font-semibold uppercase text-primary tracking-widest">
            TRANSPARENT TIERS
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight font-sans">
            Simple, Honest Plans
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Predictable plans for individual builders, student engineers, and technology startups.
          </p>
        </div>

        {/* Tier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* Developer Tier */}
          <div className="flex flex-col justify-between p-8 rounded-2xl border border-border bg-card shadow-xs">
            <div className="space-y-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-muted-foreground uppercase">
                  Community Edition
                </div>
                <h2 className="text-xl font-bold text-foreground mt-1">Community & Developer</h2>
                <p className="text-xs text-muted-foreground mt-1">Full access for local development and portfolio evaluation</p>
              </div>
              <div className="text-4xl font-extrabold font-mono text-foreground">
                $0 <span className="text-xs font-normal font-sans text-muted-foreground">/ forever</span>
              </div>
              <ul className="space-y-2.5 text-xs text-muted-foreground pt-4 border-t border-border">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500 shrink-0" /> Unlimited local workflow graphs</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500 shrink-0" /> Natural language AI workflow synthesizer</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500 shrink-0" /> All native integrations (Telegram, Discord, Email, HTTP)</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500 shrink-0" /> Sub-millisecond Kahn&apos;s DAG cycle validation</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500 shrink-0" /> Full execution audit trails & duration logs</li>
              </ul>
            </div>
            <div className="pt-6">
              <Link href="/app">
                <Button variant="outline" className="w-full text-xs font-semibold h-10">
                  Launch Studio Now
                </Button>
              </Link>
            </div>
          </div>

          {/* Pro / Cloud Tier */}
          <div className="flex flex-col justify-between p-8 rounded-2xl border-2 border-primary relative overflow-hidden bg-gradient-to-b from-primary/5 via-card to-card shadow-md">
            <div className="absolute top-4 right-4">
              <Badge className="bg-primary text-primary-foreground text-[10px] font-semibold">
                RECOMMENDED
              </Badge>
            </div>
            <div className="space-y-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-primary uppercase">
                  Production Cloud
                </div>
                <h2 className="text-xl font-bold text-foreground mt-1">Production Cloud</h2>
                <p className="text-xs text-muted-foreground mt-1">High-throughput execution for production automation pipelines</p>
              </div>
              <div className="text-4xl font-extrabold font-mono text-foreground">
                $29 <span className="text-xs font-normal font-sans text-muted-foreground">/ month</span>
              </div>
              <ul className="space-y-2.5 text-xs text-muted-foreground pt-4 border-t border-border">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary shrink-0" /> Everything in Developer plan</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary shrink-0" /> 100,000 monthly cloud execution runs</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary shrink-0" /> Google Gemini 2.5 Flash managed API quota</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary shrink-0" /> High-frequency 1-minute cron schedules</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary shrink-0" /> Dedicated IP pools for transactional email</li>
              </ul>
            </div>
            <div className="pt-6">
              <Link href="/signup">
                <Button className="w-full text-xs font-semibold h-10">
                  Start 14-Day Free Trial
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Feature Comparison Matrix Table (Stripe Style) */}
        <div className="space-y-6 pt-8">
          <div className="text-center space-y-1">
            <h3 className="text-xl font-bold text-foreground">Detailed Feature Comparison</h3>
            <p className="text-xs text-muted-foreground">Every architectural capability benchmarked side-by-side.</p>
          </div>

          <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/40 font-mono text-[11px] text-muted-foreground uppercase">
                    <th className="p-4 pl-6">Capability</th>
                    <th className="p-4">Developer</th>
                    <th className="p-4 pr-6">Production Cloud</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-sans">
                  {COMPARISON_ROWS.map((row, i) => (
                    <tr key={i} className="hover:bg-muted/20 transition-colors">
                      <td className="p-4 pl-6 font-medium text-foreground">{row.feature}</td>
                      <td className="p-4 text-muted-foreground font-mono text-[11px]">{row.dev}</td>
                      <td className="p-4 pr-6 text-foreground font-mono text-[11px] font-semibold">{row.pro}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 bg-muted/20 text-xs text-muted-foreground">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BrandLogo />
            <span className="text-[11px] text-muted-foreground ml-2">
              &copy; {new Date().getFullYear()} AetherFlow. Transparent Pricing.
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