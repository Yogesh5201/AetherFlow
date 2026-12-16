"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, User, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Card } from "@/components/ui/card.jsx";
import { Logomark } from "@/components/ui/Logomark.jsx";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || cleanName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setError("Please enter a valid email address (e.g. name@example.com).");
      return;
    }

    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (/\s/.test(password)) {
      setError("Password cannot contain spaces.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName, email: cleanEmail, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Signup failed");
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
            <span className="text-[11px] font-mono text-[#45B8D5]">Workspace Provisioning</span>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground leading-snug">
              Build, validate, and monitor automated pipelines in minutes.
            </h2>
          </div>

          <div className="rounded-lg border border-border bg-background p-4 font-mono text-[11px] space-y-2">
            <div className="flex items-center justify-between text-muted-foreground pb-2 border-b border-border">
              <span>security/isolation</span>
              <span className="text-[#35C995]">ENFORCED</span>
            </div>
            <div className="text-muted-foreground">• Isolated tenant workflows &amp; schedules</div>
            <div className="text-muted-foreground">• Draft-by-default explicit execution consent</div>
            <div className="text-muted-foreground">• Sandboxed local file I/O &amp; Test Run simulator</div>
          </div>
        </div>

        <div className="text-[11px] font-mono text-muted-foreground">
          AetherFlow Engine v1.4 · Pure JavaScript Runtime
        </div>
      </div>

      {/* Right Signup Form */}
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
              Create your AetherFlow account
            </h1>
            <p className="text-xs text-muted-foreground">
              Set up your workflow automation workspace.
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
                <label htmlFor="signup-name" className="text-xs font-medium text-foreground block">
                  Full name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                  <Input
                    id="signup-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="pl-8 text-xs"
                    placeholder="Alex Vance"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="signup-email" className="text-xs font-medium text-foreground block">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                  <Input
                    id="signup-email"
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
                <label htmlFor="signup-password" className="text-xs font-medium text-foreground block">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                  <Input
                    id="signup-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-8 text-xs"
                    placeholder="Minimum 6 characters"
                  />
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full text-xs h-9 gap-1.5 font-semibold">
                {loading ? "Creating account..." : "Create account"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </form>
          </Card>

          <p className="text-center text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
