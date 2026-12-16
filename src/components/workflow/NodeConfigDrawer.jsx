"use client";

import { X, Trash2, Info, Sparkles, Copy, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Badge } from "@/components/ui/badge.jsx";

export function NodeConfigDrawer({ node, onClose, onUpdate, onDelete }) {
  const [copiedToken, setCopiedToken] = useState(false);
  if (!node) return null;

  const data = node.data || {};
  const config = data.config || {};
  const subtype = data.type;

  const handleConfigChange = (key, value) => {
    onUpdate({
      ...node,
      data: {
        ...data,
        config: {
          ...config,
          [key]: value,
        },
      },
    });
  };

  const handleLabelChange = (newLabel) => {
    onUpdate({
      ...node,
      data: {
        ...data,
        label: newLabel,
      },
    });
  };

  const copyToken = (tok) => {
    navigator.clipboard.writeText(tok);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 1500);
  };

  return (
    <div className="w-80 sm:w-[340px] border-l border-border bg-secondary flex flex-col justify-between z-20 font-sans shrink-0">
      <div className="overflow-y-auto flex-1">
        {/* Inspector Header */}
        <div className="flex items-start justify-between px-4 py-3 border-b border-border bg-card">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-medium text-[#45B8D5]">
                Step Inspector
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-popover border border-border text-muted-foreground">
                {node.id}
              </span>
            </div>
            <h3 className="text-sm font-semibold text-foreground truncate mt-0.5">
              {data.label || "Configuration"}
            </h3>
            <span className="text-[10px] font-mono text-muted-foreground">{subtype}</span>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground p-1 rounded-md hover:bg-popover transition-colors"
            aria-label="Close inspector"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Step Label */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">Step Label</label>
            <Input
              value={data.label || ""}
              onChange={(e) => handleLabelChange(e.target.value)}
              placeholder="Step Name"
              className="text-xs h-8"
            />
          </div>

          <div className="border-t border-border pt-4 space-y-4">

        {/* Dynamic configuration fields based on subtype */}
        {subtype === "HTTP_REQUEST" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Target URL (HTTPS)</label>
              <Input
                value={config.url || ""}
                onChange={(e) => handleConfigChange("url", e.target.value)}
                placeholder="https://api.example.com/v1/data"
                className="text-xs font-mono"
              />
              <span className="text-[10px] text-muted-foreground font-mono">
                SSRF Guard: Private IPs & metadata blocked
              </span>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">HTTP Method</label>
              <select
                value={config.method || "GET"}
                onChange={(e) => handleConfigChange("method", e.target.value)}
                className="w-full rounded-lg border border-border bg-popover/60 px-3 py-1.5 text-xs outline-none"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>
          </div>
        )}

        {/* YouTube Actions */}
        {subtype === "YOUTUBE_LIST_UPLOADS" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Channel ID</label>
              <Input
                value={config.channelId || ""}
                onChange={(e) => handleConfigChange("channelId", e.target.value)}
                placeholder="UC_x5XG1OV2P6uZZ5FSM9Ttw"
                className="text-xs font-mono"
              />
              <span className="text-[10px] text-muted-foreground">
                Retrieves latest uploaded video URL and title
              </span>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Max Results</label>
              <Input
                type="number"
                value={config.maxResults || 3}
                onChange={(e) => handleConfigChange("maxResults", Number(e.target.value))}
                className="text-xs font-mono"
                min="1"
                max="10"
              />
            </div>
          </div>
        )}

        {subtype === "YOUTUBE_GET_VIDEO" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">YouTube Video ID or URL</label>
              <Input
                value={config.videoId || ""}
                onChange={(e) => handleConfigChange("videoId", e.target.value)}
                placeholder="dQw4w9WgXcQ or https://youtu.be/..."
                className="text-xs font-mono"
              />
            </div>
          </div>
        )}

        {/* GitHub Actions */}
        {subtype === "GITHUB_GET_REPO" && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">Owner</label>
                <Input
                  value={config.owner || ""}
                  onChange={(e) => handleConfigChange("owner", e.target.value)}
                  placeholder="facebook"
                  className="text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">Repo</label>
                <Input
                  value={config.repo || ""}
                  onChange={(e) => handleConfigChange("repo", e.target.value)}
                  placeholder="react"
                  className="text-xs font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {subtype === "GITHUB_GET_ISSUES" && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">Owner</label>
                <Input
                  value={config.owner || ""}
                  onChange={(e) => handleConfigChange("owner", e.target.value)}
                  placeholder="facebook"
                  className="text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">Repo</label>
                <Input
                  value={config.repo || ""}
                  onChange={(e) => handleConfigChange("repo", e.target.value)}
                  placeholder="react"
                  className="text-xs font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* Local File Operations */}
        {subtype === "LOCAL_FILE_READ" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">File Path in Sandbox</label>
              <Input
                value={config.filePath || ""}
                onChange={(e) => handleConfigChange("filePath", e.target.value)}
                placeholder="data/input.csv"
                className="text-xs font-mono"
              />
              <span className="text-[10px] text-muted-foreground font-mono">
                Sandboxed in storage/sandbox (path traversal protected)
              </span>
            </div>
          </div>
        )}

        {subtype === "LOCAL_FILE_WRITE" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">File Path in Sandbox</label>
              <Input
                value={config.filePath || ""}
                onChange={(e) => handleConfigChange("filePath", e.target.value)}
                placeholder="reports/summary.txt"
                className="text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Content</label>
              <textarea
                rows={3}
                value={config.content || ""}
                onChange={(e) => handleConfigChange("content", e.target.value)}
                placeholder="Content: {{node-1.output.text}}"
                className="w-full rounded-lg border border-border bg-popover/60 p-2 text-xs font-mono outline-none"
              />
            </div>
          </div>
        )}

        {/* Messaging */}
        {subtype === "SEND_EMAIL" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Recipient Email</label>
              <Input
                type="email"
                value={config.to || ""}
                onChange={(e) => handleConfigChange("to", e.target.value)}
                placeholder="recipient@domain.com"
                className="text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Subject Line</label>
              <Input
                value={config.subject || ""}
                onChange={(e) => handleConfigChange("subject", e.target.value)}
                placeholder="Automated Execution Report"
                className="text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Email Body</label>
              <textarea
                rows={4}
                value={config.html || config.text || ""}
                onChange={(e) => handleConfigChange("html", e.target.value)}
                placeholder="Report: {{node-1.output.text}}"
                className="w-full rounded-lg border border-border bg-popover/60 p-2.5 text-xs font-mono outline-none focus:border-primary"
              />
            </div>
          </div>
        )}

        {subtype === "TELEGRAM_MESSAGE" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Chat ID / Channel</label>
              <Input
                value={config.chatId || ""}
                onChange={(e) => handleConfigChange("chatId", e.target.value)}
                placeholder="-100123456789 or @channel"
                className="text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Message Template</label>
              <textarea
                rows={4}
                value={config.message || ""}
                onChange={(e) => handleConfigChange("message", e.target.value)}
                placeholder="Digest: {{node-2.output.latestVideoUrl}}"
                className="w-full rounded-lg border border-border bg-popover/60 p-2 text-xs outline-none focus:border-primary"
              />
            </div>
          </div>
        )}

        {subtype === "DISCORD_MESSAGE" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Webhook URL</label>
              <Input
                value={config.webhookUrl || ""}
                onChange={(e) => handleConfigChange("webhookUrl", e.target.value)}
                placeholder="https://discord.com/api/webhooks/..."
                className="text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Message</label>
              <textarea
                rows={3}
                value={config.message || ""}
                onChange={(e) => handleConfigChange("message", e.target.value)}
                placeholder="Notification payload..."
                className="w-full rounded-lg border border-border bg-popover/60 p-2 text-xs outline-none focus:border-primary"
              />
            </div>
          </div>
        )}

        {subtype === "SLACK_MESSAGE" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Message</label>
              <textarea
                rows={3}
                value={config.message || ""}
                onChange={(e) => handleConfigChange("message", e.target.value)}
                placeholder="Slack notification..."
                className="w-full rounded-lg border border-border bg-popover/60 p-2 text-xs outline-none focus:border-primary"
              />
            </div>
          </div>
        )}

        {subtype === "AI_GENERATE" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Prompt Instruction</label>
              <textarea
                rows={4}
                value={config.prompt || ""}
                onChange={(e) => handleConfigChange("prompt", e.target.value)}
                placeholder="Summarize the incoming data and format an executive digest..."
                className="w-full rounded-lg border border-border bg-popover/60 p-2 text-xs outline-none focus:border-primary"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Model Engine</label>
              <select
                value={config.model || "gemini-2.5-flash"}
                onChange={(e) => handleConfigChange("model", e.target.value)}
                className="w-full rounded-lg border border-border bg-popover/60 px-3 py-1.5 text-xs outline-none font-mono"
              >
                <option value="gemini-2.5-flash">Gemini 2.5 Flash (Ultra Fast & Structured)</option>
              </select>
            </div>
          </div>
        )}

        {subtype === "SCHEDULED" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Cron Expression</label>
              <Input
                value={config.cron || "0 8 * * *"}
                onChange={(e) => handleConfigChange("cron", e.target.value)}
                placeholder="0 8 * * * (Every day at 8 AM)"
                className="text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Timezone</label>
              <Input
                value={config.timezone || "UTC"}
                onChange={(e) => handleConfigChange("timezone", e.target.value)}
                placeholder="UTC or America/New_York"
                className="text-xs font-mono"
              />
            </div>
          </div>
        )}

        {subtype === "DELAY" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Delay (Milliseconds)</label>
              <Input
                type="number"
                value={config.delayMs || 1000}
                onChange={(e) => handleConfigChange("delayMs", Number(e.target.value))}
                placeholder="1000"
                className="text-xs font-mono"
              />
            </div>
          </div>
        )}

          </div>

          {/* Dynamic Variable Helper Box */}
          <div className="rounded-lg border border-border bg-card p-3 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-medium text-foreground text-[11px]">
              <Sparkles className="h-3.5 w-3.5 text-[#45B8D5]" />
              <span>Output Variable Token</span>
            </div>
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              Copy this token to reference this node&apos;s output in downstream steps:
            </p>
            <div
              onClick={() => copyToken(`{{${node.id}.output.text}}`)}
              className="flex items-center justify-between rounded-md bg-background px-2.5 py-1.5 border border-border cursor-pointer hover:border-primary/50 transition-colors font-mono text-[10px]"
            >
              <span className="truncate">{'{{'}{node.id}.output.text{'}}'}</span>
              {copiedToken ? <Check className="h-3 w-3 text-[#35C995] shrink-0" /> : <Copy className="h-3 w-3 text-muted-foreground shrink-0" />}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Step Action */}
      <div className="p-3 border-t border-border bg-card shrink-0">
        <Button
          variant="destructive"
          size="sm"
          onClick={() => onDelete(node.id)}
          className="w-full gap-2 text-xs h-8"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Delete Step</span>
        </Button>
      </div>
    </div>
  );
}
