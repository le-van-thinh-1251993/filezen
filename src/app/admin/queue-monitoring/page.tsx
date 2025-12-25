"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, AlertCircle, Activity, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-context";

interface QueueStats {
  queue: {
    high: number;
    low: number;
    total: number;
  };
  jobs: {
    total: number;
    queued: number;
    processing: number;
    success: number;
    failed: number;
    lastHour: number;
    lastDay: number;
  };
  metrics: {
    avgProcessingTimeMs: number;
    failRate: number;
  };
  recentFailures: Array<{
    id: string;
    tool: string;
    errorMessage: string | null;
    retryCount: number;
    createdAt: string;
    finishedAt: string | null;
  }>;
  toolStats: Array<{
    tool: string;
    count: number;
  }>;
}

export default function QueueMonitoringPage() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<QueueStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const res = await fetch('/api/admin/queue-stats', {
        credentials: 'include', // Important: include cookies for admin session
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (!res.ok) {
        // Check if it's an auth error
        if (res.status === 401 || res.status === 403) {
          setError(t["admin.queue.error.unauthorized"] || 'Unauthorized. Please login again.');
          return;
        }
        throw new Error(`Failed to fetch stats: ${res.status} ${res.statusText}`);
      }
      
      const data = await res.json();
      if (data.success && data.data) {
        setStats(data.data);
        setError(null);
      } else {
        setError(data.error || (t["admin.queue.error.fetchFailed"] || 'Failed to fetch stats'));
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setError(t["admin.queue.error.timeout"] || 'Request timeout. Please try again.');
      } else if (err.name === 'TypeError' || err.message === 'Failed to fetch') {
        setError(t["admin.queue.error.network"] || 'Network error. Please check your connection.');
      } else {
        setError(err.message || (t["admin.queue.error.fetchFailed"] || 'Failed to fetch stats'));
      }
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchStats();

    if (autoRefresh) {
      const interval = setInterval(fetchStats, 5000); // Refresh every 5 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh, fetchStats]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!stats) return null;

  const completedJobs = stats.jobs.success + stats.jobs.failed;
  const successRate = completedJobs > 0 ? ((stats.jobs.success / completedJobs) * 100).toFixed(1) : 0;

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t["admin.queue.title"] || "Queue Monitoring"}</h1>
          <p className="text-muted-foreground">{t["admin.queue.description"] || "Real-time job queue statistics and health metrics"}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={autoRefresh ? "default" : "outline"}
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            {autoRefresh ? (t["admin.queue.autoRefreshOn"] || "Auto-refresh ON") : (t["admin.queue.autoRefreshOff"] || "Auto-refresh OFF")}
          </Button>
          <Button variant="outline" size="sm" onClick={fetchStats}>
            {t["admin.queue.refreshNow"] || "Refresh Now"}
          </Button>
        </div>
      </div>

      {/* Queue Status */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t["admin.queue.highPriority"] || "High Priority Queue"}</CardTitle>
            <Activity className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.queue.high}</div>
            <p className="text-xs text-muted-foreground">{t["admin.queue.highPriorityDesc"] || "PDF tools (high priority)"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t["admin.queue.lowPriority"] || "Low Priority Queue"}</CardTitle>
            <Activity className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.queue.low}</div>
            <p className="text-xs text-muted-foreground">{t["admin.queue.lowPriorityDesc"] || "Image, Excel, Text tools"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t["admin.queue.totalPending"] || "Total Pending"}</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.queue.total}</div>
            <p className="text-xs text-muted-foreground">{t["admin.queue.totalPendingDesc"] || "Jobs waiting for processing"}</p>
          </CardContent>
        </Card>
      </div>

      {/* Job Statistics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t["admin.queue.totalJobs"] || "Total Jobs"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.jobs.total}</div>
            <p className="text-xs text-muted-foreground">{t["admin.queue.totalJobsDesc"] || "All time"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t["admin.queue.processing"] || "Processing"}</CardTitle>
            <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.jobs.processing}</div>
            <p className="text-xs text-muted-foreground">{t["admin.queue.processingDesc"] || "Currently running"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t["admin.queue.success"] || "Success"}</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.jobs.success}</div>
            <p className="text-xs text-muted-foreground">{(t["admin.queue.successRate"] || "{rate}% success rate").replace("{rate}", String(successRate))}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t["admin.queue.failed"] || "Failed"}</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.jobs.failed}</div>
            <p className="text-xs text-muted-foreground">{(t["admin.queue.failRate"] || "{rate}% fail rate").replace("{rate}", stats.metrics.failRate.toFixed(1))}</p>
          </CardContent>
        </Card>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t["admin.queue.processingTime"] || "Processing Time"}</CardTitle>
            <CardDescription>{t["admin.queue.processingTimeDesc"] || "Average time to complete a job"}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {(stats.metrics.avgProcessingTimeMs / 1000).toFixed(2)}s
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {t["admin.queue.processingTimeBased"] || "Based on successful jobs in last 24 hours"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t["admin.queue.activity"] || "Activity"}</CardTitle>
            <CardDescription>{t["admin.queue.activityDesc"] || "Job volume over time"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm">{t["admin.queue.lastHour"] || "Last Hour"}</span>
              <span className="font-bold">{stats.jobs.lastHour} {t["admin.queue.jobs"] || "jobs"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">{t["admin.queue.last24Hours"] || "Last 24 Hours"}</span>
              <span className="font-bold">{stats.jobs.lastDay} {t["admin.queue.jobs"] || "jobs"}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tool Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>{t["admin.queue.topTools"] || "Top Tools"}</CardTitle>
          <CardDescription>{t["admin.queue.topToolsDesc"] || "Most frequently used tools"}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.toolStats.slice(0, 5).map((tool) => {
              const maxCount = stats.toolStats[0]?.count || 1;
              const percentage = (tool.count / maxCount) * 100;
              return (
                <div key={tool.tool} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{tool.tool}</span>
                    <span className="text-muted-foreground">{tool.count} {t["admin.queue.jobs"] || "jobs"}</span>
                  </div>
                  <Progress value={percentage} />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Failures */}
      {stats.recentFailures.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t["admin.queue.recentFailures"] || "Recent Failures"}</CardTitle>
            <CardDescription>{t["admin.queue.recentFailuresDesc"] || "Last 10 failed jobs"}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentFailures.map((job) => (
                <div key={job.id} className="flex items-start gap-4 p-3 border rounded-lg">
                  <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{job.tool}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {(t["admin.queue.retry"] || "Retry: {count}/3").replace("{count}", job.retryCount.toString())}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {job.errorMessage || (t["admin.queue.unknownError"] || 'Unknown error')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(t["admin.queue.jobId"] || "Job ID: {id}...").replace("{id}", job.id.slice(0, 8))}
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(job.finishedAt || job.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
