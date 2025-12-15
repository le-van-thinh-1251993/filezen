/**
 * Queue Monitoring API
 * GET /api/admin/queue-stats
 * 
 * Returns queue length, job statistics, and health metrics
 */

import { NextRequest, NextResponse } from 'next/server';
import { withLogging, createErrorResponse } from '@/lib/middleware';
import { requireSuperAdminApi } from '@/lib/admin-auth';
import { getQueueLength } from '@/lib/queue';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    // Require super_admin role
    const auth = await requireSuperAdminApi(request);
    if (!auth.ok) {
      return auth.res;
    }

    try {
      // Get queue lengths
      const [highQueueLength, lowQueueLength] = await Promise.all([
        getQueueLength('high'),
        getQueueLength('low'),
      ]);

      // Get job statistics from database
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      const [
        totalJobs,
        queuedJobs,
        processingJobs,
        successJobs,
        failedJobs,
        jobsLastHour,
        jobsLastDay,
      ] = await Promise.all([
        // Total jobs
        prisma.job.count(),

        // Jobs by status
        prisma.job.count({ where: { status: 'queued' } }),
        prisma.job.count({ where: { status: 'processing' } }),
        prisma.job.count({ where: { status: 'success' } }),
        prisma.job.count({ where: { status: 'failed' } }),

        // Jobs last hour
        prisma.job.count({ where: { createdAt: { gte: oneHourAgo } } }),

        // Jobs last 24 hours
        prisma.job.count({ where: { createdAt: { gte: oneDayAgo } } }),
      ]);

      // Get average processing time with raw query
      const avgTimeResult = await prisma.$queryRaw<{ avg: number | null }[]>`
        SELECT AVG(EXTRACT(EPOCH FROM (finished_at - started_at)) * 1000) as avg
        FROM jobs
        WHERE status = 'success' 
        AND finished_at >= ${oneDayAgo}
        AND started_at IS NOT NULL
      `;

      const avgProcessingTimeMs = avgTimeResult[0]?.avg ? Number(avgTimeResult[0].avg) : 0;

      // Calculate fail rate
      const completedJobs = successJobs + failedJobs;
      const failRate = completedJobs > 0 ? (failedJobs / completedJobs) * 100 : 0;

      // Get recent failed jobs
      const recentFailedJobs = await prisma.job.findMany({
        where: { status: 'failed' },
        orderBy: { finishedAt: 'desc' },
        take: 10,
        select: {
          id: true,
          tool: true,
          errorMessage: true,
          retryCount: true,
          createdAt: true,
          finishedAt: true,
        },
      });

      // Tool distribution
      const toolStats = await prisma.job.groupBy({
        by: ['tool'],
        _count: { tool: true },
        orderBy: { _count: { tool: 'desc' } },
        take: 10,
      });

      logger.info('Queue stats retrieved', { requestId });

      return NextResponse.json({
        success: true,
        data: {
          queue: {
            high: highQueueLength,
            low: lowQueueLength,
            total: highQueueLength + lowQueueLength,
          },
          jobs: {
            total: totalJobs,
            queued: queuedJobs,
            processing: processingJobs,
            success: successJobs,
            failed: failedJobs,
            lastHour: jobsLastHour,
            lastDay: jobsLastDay,
          },
          metrics: {
            avgProcessingTimeMs: Math.round(avgProcessingTimeMs),
            failRate: parseFloat(failRate.toFixed(2)),
          },
          recentFailures: recentFailedJobs,
          toolStats: toolStats.map((stat) => ({
            tool: stat.tool || 'unknown',
            count: stat._count.tool,
          })),
        },
        requestId,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Failed to get queue stats', { error: errorMessage });
      return createErrorResponse('STATS_ERROR', 'Failed to retrieve queue statistics', 500, requestId);
    }
  });
}
