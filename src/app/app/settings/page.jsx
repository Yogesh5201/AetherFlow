"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { User, Shield, Moon, Sun, Check, Sparkles, Building2, Clock, Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { useTheme } from "@/components/theme-provider.jsx";

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const [saved, setSaved] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("Acme Production");
  const [notificationEmail, setNotificationEmail] = useState("yk3547074@gmail.com");
  const [defaultTimeout, setDefaultTimeout] = useState("60");
  const [userName, setUserName] = useState("Operator");
  const [userEmail, setUserEmail] = useState("user@aetherflow.dev");

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setUserName(data.user.name || "Operator");
            setUserEmail(data.user.email || "user@aetherflow.dev");
          }
        }
      } catch (_) {}
    }
    loadUser();
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Workspace Settings
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Manage your user profile, workspace preferences, execution parameters, and interface theme.
        </p>
      </div>

      <div className="flex items-center gap-2 border-b border-border pb-3 text-xs">
        <Button variant="secondary" size="sm" className="text-xs h-7">
          General
        </Button>
        <Link href="/app/settings/security">
          <Button variant="ghost" size="sm" className="text-xs h-7">
            Security & Keys
          </Button>
        </Link>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Workspace Profile */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-semibold">Workspace Profile</CardTitle>
              </div>
              <Badge variant="outline" className="text-[10px] font-mono">
                ID: ws_01h92k8a
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Primary organization identifier and telemetry notification targets
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Workspace Name</label>
                <Input
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  className="text-xs h-8"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Alert Delivery Email</label>
                <Input
                  value={notificationEmail}
                  onChange={(e) => setNotificationEmail(e.target.value)}
                  className="text-xs h-8"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Account */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-semibold">User Account</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Account identity used for audit log attribution and authentication
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Full Name</label>
                <Input value={userName} onChange={(e) => setUserName(e.target.value)} className="text-xs h-8" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Account Email</label>
                <Input value={userEmail} disabled className="text-xs h-8 bg-muted/50 font-mono" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Execution Guardrails */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-semibold">Execution Guardrails</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Configure maximum step timeout thresholds and retry bounds for automated jobs
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Default Node Timeout (seconds)
                </label>
                <Input
                  type="number"
                  value={defaultTimeout}
                  onChange={(e) => setDefaultTimeout(e.target.value)}
                  className="text-xs h-8"
                  min="5"
                  max="300"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Max Automatic Retries</label>
                <Input defaultValue="3" disabled className="text-xs h-8 bg-muted/50" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Appearance & Theme */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              {theme === "dark" ? <Moon className="h-4 w-4 text-primary" /> : <Sun className="h-4 w-4 text-primary" />}
              <CardTitle className="text-sm font-semibold">Appearance & Palette</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Select between our warm white porcelain canvas and Raycast-grade dark theme
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-xs font-medium text-foreground">
                Current Mode: {theme === "dark" ? "Dark Theme (#090A0F)" : "Warm White (#F8F9FC)"}
              </div>
              <div className="text-[11px] text-muted-foreground">
                Persisted in local storage across browser sessions
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              className="gap-2 text-xs h-8"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>Switch to {theme === "dark" ? "Light" : "Dark"}</span>
            </Button>
          </CardContent>
        </Card>

        {/* Save Bar */}
        <div className="flex items-center justify-between pt-2">
          {saved ? (
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <Check className="h-3.5 w-3.5" />
              <span>Workspace preferences saved successfully.</span>
            </div>
          ) : (
            <span className="text-[11px] text-muted-foreground">
              Unsaved changes will apply to your active workspace session.
            </span>
          )}
          <Button type="submit" size="sm" className="text-xs h-8 px-4 ml-auto">
            Save Preferences
          </Button>
        </div>
      </form>
    </div>
  );
}