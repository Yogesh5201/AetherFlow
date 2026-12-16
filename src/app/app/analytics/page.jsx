"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { TrendingUp, CheckCircle2, XCircle, Clock, BarChart3, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card.jsx";
import { formatDuration } from "@/lib/utils.js";

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("7d");

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const res = await fetch("/api/analytics");
        const data = await res.json();
        setAnalytics(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const metrics = analytics?.metrics || {
    totalExecutions: 0,
    successfulExecutions: 0,
    failedExecutions: 0,
    successRate: 0,
    failureRate: 0,
    avgDurationMs: 0,
  };

  const activityData = analytics?.activityData || [];
  const topWorkflows = analytics?.topWorkflows || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-sans">
            Analytics & Metrics
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Real reliability, execution volume, and performance computed from database records.
          </p>
        </div>

        {/* Date Range Selector */}
        <div className="flex items-center gap-1.5 bg-muted/40 p-1 rounded-lg border border-border text-xs">
          {["7d", "30d", "All"].map((r) => (
            <button
              key={r}
              onClick={() => setDateRange(r)}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                dateRange === r ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {r === "7d" ? "Last 7 Days" : r === "30d" ? "Last 30 Days" : "All Time"}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium">Total Runs</span>
            <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold font-mono text-foreground mt-1">
            {metrics.totalExecutions}
          </div>
          <p className="text-[10px] text-muted-foreground font-mono">Actual DB records</p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium">Success Rate</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
            {metrics.successRate}%
          </div>
          <p className="text-[10px] text-muted-foreground font-mono">
            {metrics.successfulExecutions} succeeded
          </p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium">Failure Rate</span>
            <XCircle className="h-3.5 w-3.5 text-destructive" />
          </div>
          <div className="text-2xl font-bold font-mono text-destructive mt-1">
            {metrics.failureRate}%
          </div>
            <p className="text-[10px] text-muted-foreground font-mono">
              {metrics.failedExecutions} {metrics.failedExecutions === 1 ? "failed run" : "failed runs"}
            </p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium">Avg. Duration</span>
            <Clock className="h-3.5 w-3.5 text-primary" />
          </div>
          <div className="text-2xl font-bold font-mono text-foreground mt-1">
            {formatDuration(metrics.avgDurationMs)}
          </div>
          <p className="text-[10px] text-muted-foreground font-mono">Wall-clock latency</p>
        </Card>
      </div>

      {/* Execution Volume Chart */}
      <Card>
        <CardHeader className="pb-3 border-b border-border">
          <CardTitle className="text-sm font-semibold">
            Execution Activity Timeline
          </CardTitle>
          <CardDescription className="text-xs">
            Daily throughput comparison of succeeded vs. failed executions
          </CardDescription>
        </CardHeader>
        <CardContent className="h-72 p-4">
          {activityData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
              No recent activity recorded.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
                <XAxis dataKey="date" fontSize={10} stroke="currentColor" opacity={0.6} />
                <YAxis fontSize={10} stroke="currentColor" opacity={0.6} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "0.5rem",
                    fontSize: "11px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="succeeded" name="Succeeded" fill="#35C995" radius={[3, 3, 0, 0]} />
                <Bar dataKey="failed" name="Failed" fill="#F47782" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Most Executed Workflows */}
      <Card>
        <CardHeader className="pb-3 border-b border-border">
          <CardTitle className="text-sm font-semibold">Most Executed Automations</CardTitle>
          <CardDescription className="text-xs">
            Pipelines generating the highest operational execution volume
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border p-0">
          {topWorkflows.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              No executions logged yet.
            </div>
          ) : (
            topWorkflows.map((w, idx) => (
              <div key={w.id} className="flex items-center justify-between p-3.5 text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-muted-foreground font-semibold">
                    0{idx + 1}
                  </span>
                  <span className="font-medium text-foreground">{w.title}</span>
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                  {w.executionCount} {w.executionCount === 1 ? "execution" : "executions"}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
