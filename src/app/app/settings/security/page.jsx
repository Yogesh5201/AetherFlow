"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Lock, Globe, Key, AlertTriangle, Terminal, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Input } from "@/components/ui/input.jsx";

const AUDIT_EVENTS = [
  { action: "SESSION_AUTHENTICATED", user: "demo@aetherflow.dev", ip: "127.0.0.1", time: "Just now" },
  { action: "WORKFLOW_EXECUTED", user: "demo@aetherflow.dev", ip: "127.0.0.1", time: "1 hour ago" },
  { action: "RESEND_KEY_ACCESSED", user: "System", ip: "Internal", time: "1 hour ago" },
  { action: "GEMINI_2_5_FLASH_INVOKED", user: "AetherFlow Engine", ip: "API Gateway", time: "Today" },
];

export default function SecuritySettingsPage() {
  const [testUrl, setTestUrl] = useState("http://169.254.169.254/latest/meta-data/");
  const [testing, setTesting] = useState(false);
  const [verdict, setVerdict] = useState(null);

  const handleTestEgress = async (e) => {
    e.preventDefault();
    if (!testUrl.trim()) return;

    setTesting(true);
    setVerdict(null);
    try {
      const res = await fetch("/api/security/test-ssrf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: testUrl }),
      });
      const data = await res.json();
      setVerdict(data);
    } catch (err) {
      setVerdict({ safe: false, message: "Network error inspecting endpoint." });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-sans">
          Security & Cryptography
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Cryptographic status, network egress firewall verification, and tenant audit logs.
        </p>
      </div>

      <div className="flex items-center gap-2 border-b border-border pb-3 text-xs">
        <Link href="/app/settings">
          <Button variant="ghost" size="sm" className="text-xs h-7">
            General
          </Button>
        </Link>
        <Button variant="secondary" size="sm" className="text-xs h-7">
          Security & Keys
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Encryption Status */}
        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <Lock className="h-4 w-4 text-primary" />
            <Badge variant="success" className="text-[9px]">AES-256-GCM Active</Badge>
          </div>
          <h3 className="text-sm font-semibold text-foreground">Hardware Key Protection</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Integration credentials are encrypted using authenticated 256-bit Galois/Counter Mode. Plaintext tokens are never written to database tables.
          </p>
        </Card>

        {/* SSRF Protection */}
        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <Globe className="h-4 w-4 text-emerald-500" />
            <Badge variant="success" className="text-[9px]">Enforced</Badge>
          </div>
          <h3 className="text-sm font-semibold text-foreground">SSRF Network Guard</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Outbound HTTP action requests re-verify destination IPs against private/loopback RFC ranges. Blocks <code>127.0.0.1</code> and <code>169.254.169.254</code>.
          </p>
        </Card>
      </div>

      {/* Interactive SSRF Egress Tester */}
      <Card>
        <CardHeader className="pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-semibold">Live SSRF Firewall Sandbox</CardTitle>
          </div>
          <CardDescription className="text-xs">
            Test any URL or IP address against the real production egress validator
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 space-y-4">
          <form onSubmit={handleTestEgress} className="flex flex-col sm:flex-row gap-2.5">
            <Input
              value={testUrl}
              onChange={(e) => setTestUrl(e.target.value)}
              placeholder="e.g. http://127.0.0.1:8000 or https://api.github.com"
              className="text-xs font-mono h-9 flex-1"
            />
            <Button type="submit" disabled={testing} className="text-xs h-9 px-4 shrink-0 font-medium">
              {testing ? "Inspecting..." : "Validate Egress Rule"}
            </Button>
          </form>

          {/* Quick presets */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            <span>Presets:</span>
            <button
              type="button"
              onClick={() => setTestUrl("http://169.254.169.254/latest/meta-data/")}
              className="rounded bg-muted/60 px-2 py-0.5 hover:text-foreground font-mono"
            >
              Cloud Metadata (169.254...)
            </button>
            <button
              type="button"
              onClick={() => setTestUrl("http://127.0.0.1:3000/internal")}
              className="rounded bg-muted/60 px-2 py-0.5 hover:text-foreground font-mono"
            >
              Loopback (127.0.0.1)
            </button>
            <button
              type="button"
              onClick={() => setTestUrl("https://api.github.com")}
              className="rounded bg-muted/60 px-2 py-0.5 hover:text-foreground font-mono"
            >
              Public API (api.github.com)
            </button>
          </div>

          {/* Verdict Box */}
          {verdict && (
            <div
              className={`rounded-xl border p-3.5 text-xs font-mono space-y-1 ${
                verdict.safe
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "border-destructive/30 bg-destructive/10 text-destructive"
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold">
                {verdict.safe ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                <span>{verdict.safe ? "EGRESS PERMITTED" : "EGRESS DENIED"}</span>
              </div>
              <p className="text-[11px] leading-relaxed">{verdict.message}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Audit Logs */}
      <Card>
        <CardHeader className="pb-3 border-b border-border">
          <CardTitle className="text-sm font-semibold">Security Audit Log</CardTitle>
          <CardDescription className="text-xs">
            Immutable log of sensitive operations and authentication milestones
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-border">
          {AUDIT_EVENTS.map((event, idx) => (
            <div key={idx} className="flex items-center justify-between p-3.5 text-xs">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                <div>
                  <div className="font-semibold text-foreground font-mono text-xs">{event.action}</div>
                  <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                    Actor: {event.user} • IP: {event.ip}
                  </div>
                </div>
              </div>
              <span className="text-muted-foreground text-[10px] font-mono">{event.time}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}