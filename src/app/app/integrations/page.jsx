"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Send,
  MessageSquare,
  Mail,
  FileSpreadsheet,
  Youtube,
  Globe,
  CheckCircle2,
  Lock,
  ExternalLink,
  ShieldCheck,
  Search,
  Check,
  AlertTriangle,
  XCircle,
  RotateCw,
  Plus,
  Key,
  X,
  Trash2,
  Workflow,
  Sparkles,
  Github,
  HardDrive,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Input } from "@/components/ui/input.jsx";

const PROVIDER_ICONS = {
  telegram: Send,
  youtube: Youtube,
  discord: MessageSquare,
  github: Github,
  slack: MessageSquare,
  email: Mail,
  file: HardDrive,
  http: Globe,
  ai: Sparkles,
};

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [activeModal, setActiveModal] = useState(null); // Selected integration for config modal
  const [formData, setFormData] = useState({});
  const [modalSaving, setModalSaving] = useState(false);
  const [modalFeedback, setModalFeedback] = useState(null);
  const [testingId, setTestingId] = useState(null);

  const fetchIntegrations = async () => {
    try {
      const res = await fetch("/api/integrations", { cache: "no-store" });
      const data = await res.json();
      setIntegrations(data.integrations || []);
    } catch (err) {
      console.error("Failed to fetch integrations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const openConfigModal = (integ) => {
    setActiveModal(integ);
    setFormData({});
    setModalFeedback(null);
  };

  const handleSaveCredentials = async (e) => {
    e.preventDefault();
    if (!activeModal) return;

    setModalSaving(true);
    setModalFeedback(null);

    try {
      const res = await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: activeModal.id,
          credentials: formData,
          action: "SAVE",
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error || data.success === false) {
        throw new Error(data.error || data.integration?.message || "Failed to save credentials.");
      }

      setModalFeedback({
        type: "success",
        message: data.integration?.message || "Credentials verified and securely stored.",
      });

      await fetchIntegrations();
      setTimeout(() => {
        setActiveModal(null);
      }, 1200);
    } catch (err) {
      setModalFeedback({
        type: "error",
        message: err.message,
      });
    } finally {
      setModalSaving(false);
    }
  };

  const handleDisconnect = async (providerId) => {
    if (!confirm("Are you sure you want to disconnect this integration?")) return;

    try {
      await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: providerId,
          action: "DISCONNECT",
        }),
      });
      fetchIntegrations();
      setActiveModal(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickTest = async (providerId) => {
    setTestingId(providerId);
    try {
      const res = await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: providerId,
          action: "TEST",
        }),
      });
      const data = await res.json();
      alert(data.message || data.error);
      fetchIntegrations();
    } catch (err) {
      alert("Test failed: " + err.message);
    } finally {
      setTestingId(null);
    }
  };

  const categories = ["ALL", "Messaging", "Media", "Alerts", "Developer", "Notification", "Storage", "AI & Synthesizer"];

  const filtered = integrations.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "ALL" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Integration Directory & Credentials
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Connect external messaging services, YouTube Data API, GitHub, and storage with AES-256-GCM encryption.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/40 px-3 py-1.5 rounded-lg border border-border">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          <span className="font-mono text-[11px]">Zero-Plaintext Vault Active</span>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto p-1 bg-muted/30 rounded-lg border border-border">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? "bg-card text-foreground shadow-xs border border-border"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64 shrink-0">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search integrations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-input bg-card pl-8 pr-3 py-1.5 text-xs outline-none focus:border-primary placeholder:text-muted-foreground shadow-xs"
          />
        </div>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((integ) => {
          const Icon = PROVIDER_ICONS[integ.id] || Globe;
          const isConnected = integ.isConnected;
          const isError = !isConnected && integ.status === "ERROR";
          const isTesting = testingId === integ.id;

          return (
            <Card
              key={integ.id}
              className="flex flex-col justify-between hover:border-primary/40 transition-colors p-5 space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-9 w-9 rounded-lg bg-popover border border-border text-primary flex items-center justify-center">
                    <Icon className="h-4 w-4" />
                  </div>
                  <Badge
                    variant={isConnected ? "success" : isError ? "destructive" : "outline"}
                    className="text-[10px] font-mono"
                  >
                    {isConnected ? "Connected" : isError ? "Verification Error" : "Not Configured"}
                  </Badge>
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-foreground">{integ.name}</h2>
                  <span className="text-[10px] font-mono text-muted-foreground">{integ.category}</span>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {integ.description}
                  </p>
                </div>

                {/* Status Message */}
                <div className="rounded-md bg-background px-2.5 py-2 text-[11px] font-mono text-muted-foreground flex items-center gap-1.5 border border-border">
                  <span
                    className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                      isConnected ? "bg-[#35C995]" : isError ? "bg-[#F47782]" : "bg-[#F0B45E]"
                    }`}
                  />
                  <span className="truncate">{integ.statusMessage}</span>
                </div>

                {/* Supported Actions Preview */}
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-muted-foreground font-semibold">
                    Supported Actions ({integ.actions?.length || 0})
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {integ.actions?.slice(0, 3).map((act) => (
                      <span
                        key={act.id}
                        className="rounded px-1.5 py-0.5 bg-muted/60 text-[9px] font-mono text-muted-foreground"
                      >
                        {act.id}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openConfigModal(integ)}
                  className="text-xs h-7 px-3 font-medium flex-1"
                >
                  <Key className="h-3 w-3 mr-1" />
                  <span>{isConnected ? "Reconfigure" : "Connect"}</span>
                </Button>

                {isConnected && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleQuickTest(integ.id)}
                    disabled={isTesting}
                    className="text-xs h-7 px-2"
                    title="Run connection ping"
                  >
                    {isTesting ? <RotateCw className="h-3 w-3 animate-spin" /> : "Ping"}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Reusable Configuration Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/85 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-md bg-popover border border-border text-primary flex items-center justify-center">
                  <Key className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Configure {activeModal.name}</h3>
                  <span className="text-[10px] font-mono text-muted-foreground">Auth: {activeModal.authType}</span>
                </div>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="text-muted-foreground hover:text-foreground p-1 rounded-md hover:bg-popover transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {modalFeedback && (
              <div
                className={`p-3 rounded-md border text-xs font-medium flex items-center gap-2 ${
                  modalFeedback.type === "success"
                    ? "border-[#35C995]/30 bg-[#35C995]/10 text-[#35C995]"
                    : "border-[#F47782]/30 bg-[#F47782]/10 text-[#F47782]"
                }`}
              >
                {modalFeedback.type === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
                <span>{modalFeedback.message}</span>
              </div>
            )}

            <form onSubmit={handleSaveCredentials} className="space-y-3.5">
              {activeModal.configFields?.length === 0 ? (
                <p className="text-xs text-muted-foreground leading-relaxed">
                  This integration operates on local safe sandbox defaults and requires no external API keys.
                </p>
              ) : (
                activeModal.configFields.map((field) => (
                  <div key={field.key} className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground flex items-center justify-between">
                      <span>{field.label}</span>
                      {field.required && <span className="text-[10px] text-primary font-mono">*Required</span>}
                    </label>
                    <Input
                      type={field.secret ? "password" : "text"}
                      placeholder={field.placeholder}
                      value={formData[field.key] || ""}
                      onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                      required={field.required}
                      className="text-xs font-mono h-8"
                    />
                  </div>
                ))
              )}

              <div className="pt-2 flex items-center justify-between gap-2">
                {activeModal.isConnected && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => handleDisconnect(activeModal.id)}
                    className="text-xs h-8 text-destructive hover:bg-destructive/10 gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Disconnect</span>
                  </Button>
                )}

                <div className="flex items-center gap-2 ml-auto">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActiveModal(null)}
                    className="text-xs h-8"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={modalSaving}
                    className="text-xs h-8 px-4 font-semibold gap-1.5"
                  >
                    {modalSaving ? "Verifying..." : "Save & Verify"}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}