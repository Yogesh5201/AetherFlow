"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Card } from "@/components/ui/card.jsx";
import { Logomark } from "@/components/ui/Logomark.jsx";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      setError("Please enter a valid email address (e.g. name@example.com).");
      return;
    }

    if (!cleanPassword) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      router.push("/app");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground grid grid-cols-1 lg:grid-cols-12">
      {/* Left Architectural Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-secondary border-r border-border flex-col justify-between p-10 bg-grid-pattern">
        <Link href="/" className="inline-flex items-center gap-2.5 w-fit group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-card border border-border group-hover:border-primary/50 transition-colors">
            <Logomark size={20} />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-foreground">AetherFlow</span>
            <span className="text-[10px] font-mono text-muted-foreground">Orchestration Engine</span>
          </div>
        </Link>

        <div className="space-y-6 max-w-md">
          <div className="space-y-2">
            <span className="text-[11px] font-mono text-[#45B8D5]">Control Studio Access</span>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground leading-snug">
              Deterministic workflow execution with full step observability.
            </h2>
          </div>

          <div className="rounded-lg border border-border bg-background p-4 font-mono text-[11px] space-y-2">
            <div className="flex items-center justify-between text-muted-foreground pb-2 border-b border-border">
              <span>runtime/dag-verifier</span>
              <span className="text-[#35C995]">ACTIVE</span>
            </div>
            <div className="text-muted-foreground">1. Kahn topological sort: <span className="text-foreground">O(V + E) cycle-free</span></div>
            <div className="text-muted-foreground">2. Credential vault: <span className="text-foreground">AES-256-GCM authenticated</span></div>
            <div className="text-muted-foreground">3. Egress firewall: <span className="text-foreground">RFC 1918 &amp; metadata blocked</span></div>
          </div>
        </div>

        <div className="text-[11px] font-mono text-muted-foreground">
          AetherFlow Engine v1.4 · Pure JavaScript Runtime
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[380px] space-y-6">
          <div className="flex flex-col space-y-1.5">
            <Link href="/" className="lg:hidden inline-flex items-center gap-2 mb-3 w-fit">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-card border border-border">
                <Logomark size={18} />
              </div>
              <span className="text-sm font-semibold text-foreground">AetherFlow</span>
            </Link>
            <h1 className="text-xl font-semibold tracking-tight text-foreground font-sans">
              Sign in to workspace
            </h1>
            <p className="text-xs text-muted-foreground">
              Enter your account credentials to continue to Control Studio.
            </p>
          </div>

          <Card className="p-6 space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-md border border-[#F47782]/35 bg-[#F47782]/10 px-3 py-2 text-xs text-[#F47782] flex items-center gap-2"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="text-xs font-medium text-foreground block">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                  <Input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-8 text-xs"
                    placeholder="name@company.com"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-password" className="text-xs font-medium text-foreground block">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                  <Input
                    id="login-password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-8 text-xs"
                    placeholder="Enter your password"
                  />
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full text-xs h-9 gap-1.5 font-semibold">
                {loading ? "Signing in..." : "Sign in"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </form>
          </Card>

          <p className="text-center text-xs text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-primary hover:underline font-medium">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
