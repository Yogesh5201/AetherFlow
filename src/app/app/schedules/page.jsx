"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  Play,
  Pause,
  Clock,
  ShieldCheck,
  Edit2,
  Trash2,
  Plus,
  X,
  Check,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { formatDate } from "@/lib/utils.js";

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit Schedule Modal State
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [editCron, setEditCron] = useState("");
  const [editTz, setEditTz] = useState("UTC");
  const [savingEdit, setSavingEdit] = useState(false);

  // New Schedule Modal State
  const [isCreating, setIsCreating] = useState(false);
  const [newWorkflowId, setNewWorkflowId] = useState("");
  const [newCron, setNewCron] = useState("0 9 * * 1");
  const [newTz, setNewTz] = useState("UTC");
  const [creatingSchedule, setCreatingSchedule] = useState(false);

  const fetchSchedules = async () => {
    try {
      const res = await fetch("/api/schedules");
      const data = await res.json();
      setSchedules(data.schedules || []);
    } catch (err) {
      console.error("Fetch schedules error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchWorkflows = async () => {
    try {
      const res = await fetch("/api/workflows");
      const data = await res.json();
      setWorkflows(data.workflows || []);
      if (data.workflows?.length > 0 && !newWorkflowId) {
        setNewWorkflowId(data.workflows[0].id);
      }
    } catch (err) {
      console.error("Fetch workflows error:", err);
    }
  };

  useEffect(() => {
    fetchSchedules();
    fetchWorkflows();
  }, []);

  const handleToggle = async (id, currentActive) => {
    try {
      await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          action: currentActive ? "PAUSE" : "RESUME",
        }),
      });
      fetchSchedules();
    } catch (err) {
      console.error("Toggle error:", err);
    }
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`Are you sure you want to delete the schedule for "${title}"? This cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/schedules?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchSchedules();
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const openEdit = (sched) => {
    setEditingSchedule(sched);
    setEditCron(sched.cronExpression);
    setEditTz(sched.timezone);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingSchedule) return;
    setSavingEdit(true);
    try {
      const res = await fetch("/api/schedules", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingSchedule.id,
          cronExpression: editCron,
          timezone: editTz,
        }),
      });
      if (res.ok) {
        setEditingSchedule(null);
        fetchSchedules();
      }
    } catch (err) {
      console.error("Edit save error:", err);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    if (!newWorkflowId) return;
    setCreatingSchedule(true);
    try {
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workflowId: newWorkflowId,
          cronExpression: newCron,
          timezone: newTz,
        }),
      });
      if (res.ok) {
        setIsCreating(false);
        fetchSchedules();
      }
    } catch (err) {
      console.error("Create schedule error:", err);
    } finally {
      setCreatingSchedule(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-sans">
            Schedules & Recurring Triggers
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Timezone-aware cron daemons with idempotency keys. Schedules start inactive and require explicit operator activation.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setIsCreating(true)}
          className="gap-1.5 text-xs h-8"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Schedule</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {schedules.length === 0 ? (
          <Card>
            <CardContent className="py-14 text-center text-xs text-muted-foreground space-y-2">
              <CalendarClock className="h-6 w-6 mx-auto text-muted-foreground/60" />
              <div>No recurring schedules configured yet. Click &quot;New Schedule&quot; to configure a cron trigger.</div>
            </CardContent>
          </Card>
        ) : (
          schedules.map((sched) => (
            <Card key={sched.id} className="p-4 shadow-2xs hover:border-primary/40 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <CalendarClock className="h-5 w-5" />
                  </div>
                  <div>
                    <Link
                      href={`/app/workflows/${sched.workflowId}`}
                      className="text-xs sm:text-sm font-semibold hover:underline text-foreground"
                    >
                      {sched.workflow?.title || "Recurring Automation Pipeline"}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span className="font-mono bg-muted/60 px-2 py-0.5 rounded text-[10px] text-foreground font-semibold">
                        {sched.cronExpression}
                      </span>
                      <span>•</span>
                      <span className="text-[11px] font-mono">TZ: {sched.timezone}</span>
                      <span>•</span>
                      <span className="text-[11px] text-primary font-medium">
                        {sched.isActive
                          ? `Next Run: ${formatDate(sched.nextRunAt)}`
                          : "Schedule Inactive"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={sched.isActive ? "success" : "outline"} className="text-[9px]">
                    {sched.isActive ? "Active Schedule" : "Paused / Inactive"}
                  </Badge>

                  {/* Pause / Resume Button */}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleToggle(sched.id, sched.isActive)}
                    className="h-8 text-xs gap-1.5 px-3"
                  >
                    {sched.isActive ? (
                      <>
                        <Pause className="h-3 w-3" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 fill-current text-emerald-500" />
                        <span>Resume</span>
                      </>
                    )}
                  </Button>

                  {/* Edit Cron / Timezone */}
                  <Button
                    size="iconSm"
                    variant="ghost"
                    onClick={() => openEdit(sched)}
                    title="Edit Cron and Timezone"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>

                  {/* Delete Schedule */}
                  <Button
                    size="iconSm"
                    variant="ghost"
                    onClick={() => handleDelete(sched.id, sched.workflow?.title || "Recurring Pipeline")}
                    title="Delete Schedule"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Edit Schedule Modal */}
      {editingSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in-50">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">
                Edit Schedule — {editingSchedule.workflow?.title}
              </h3>
              <button
                onClick={() => setEditingSchedule(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-foreground block mb-1">
                  Cron Expression (Standard 5-part cron syntax)
                </label>
                <input
                  type="text"
                  value={editCron}
                  onChange={(e) => setEditCron(e.target.value)}
                  placeholder="0 9 * * 1"
                  required
                  className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs outline-none focus:border-primary"
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  Examples: <code className="font-mono">0 8 * * *</code> (daily 8am), <code className="font-mono">0 9 * * 1</code> (every Monday 9am)
                </p>
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">
                  Timezone
                </label>
                <select
                  value={editTz}
                  onChange={(e) => setEditTz(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs outline-none focus:border-primary"
                >
                  <option value="UTC">UTC (Coordinated Universal Time)</option>
                  <option value="America/New_York">America/New_York (EST/EDT)</option>
                  <option value="America/Los_Angeles">America/Los_Angeles (PST/PDT)</option>
                  <option value="Europe/London">Europe/London (GMT/BST)</option>
                  <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingSchedule(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={savingEdit}>
                  {savingEdit ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Schedule Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in-50">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">
                Configure New Recurring Schedule
              </h3>
              <button
                onClick={() => setIsCreating(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSchedule} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-foreground block mb-1">
                  Target Workflow
                </label>
                <select
                  value={newWorkflowId}
                  onChange={(e) => setNewWorkflowId(e.target.value)}
                  required
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs outline-none focus:border-primary"
                >
                  {workflows.map((wf) => (
                    <option key={wf.id} value={wf.id}>
                      {wf.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">
                  Cron Expression
                </label>
                <input
                  type="text"
                  value={newCron}
                  onChange={(e) => setNewCron(e.target.value)}
                  placeholder="0 9 * * 1"
                  required
                  className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">
                  Timezone
                </label>
                <select
                  value={newTz}
                  onChange={(e) => setNewTz(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs outline-none focus:border-primary"
                >
                  <option value="UTC">UTC (Coordinated Universal Time)</option>
                  <option value="America/New_York">America/New_York (EST/EDT)</option>
                  <option value="America/Los_Angeles">America/Los_Angeles (PST/PDT)</option>
                  <option value="Europe/London">Europe/London (GMT/BST)</option>
                  <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                </select>
              </div>

              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-[11px] text-muted-foreground space-y-1">
                <span className="font-semibold text-foreground block">
                  Explicit Consent Protocol
                </span>
                <span>
                  The schedule will be created in an <strong>inactive</strong> state. You must explicitly click &quot;Resume&quot; to begin automated background executions.
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreating(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={creatingSchedule}>
                  {creatingSchedule ? "Creating..." : "Create Inactive Schedule"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Scheduler Guarantees Box */}
      <div className="rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground space-y-1">
        <div className="font-semibold text-foreground flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span>Execution Idempotency & Explicit Consent</span>
        </div>
        <p className="leading-relaxed text-[11px]">
          Schedules are stored in the database as the immutable source of truth and reconciled with the queue engine.
          Workflows and schedules never start automatically on application launch or workflow save; explicit operator activation is strictly required.
        </p>
      </div>
    </div>
  );
}
