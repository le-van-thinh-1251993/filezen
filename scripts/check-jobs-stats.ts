// Script to check jobs in database and stats
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkJobs() {
  try {
    console.log('Checking jobs in database...\n');

    // Count all jobs
    const totalJobs = await prisma.job.count();
    console.log(`Total jobs: ${totalJobs}`);

    if (totalJobs === 0) {
      console.log('\n⚠️ No jobs found in database!');
      console.log('This means no tool actions have been recorded yet.');
      return;
    }

    // Get jobs by status
    const byStatus = await prisma.job.groupBy({
      by: ['status'],
      _count: { id: true },
    });
    console.log('\nJobs by status:');
    byStatus.forEach((stat) => {
      console.log(`  ${stat.status}: ${stat._count.id}`);
    });

    // Get jobs by tool
    const byTool = await prisma.job.groupBy({
      by: ['tool'],
      _count: { id: true },
      orderBy: {
        _count: { id: 'desc' },
      },
      take: 10,
    });
    console.log('\nTop 10 tools by job count:');
    byTool.forEach((stat) => {
      console.log(`  ${stat.tool}: ${stat._count.id}`);
    });

    // Get recent jobs
    const recentJobs = await prisma.job.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        tool: true,
        status: true,
        createdAt: true,
        resultKey: true,
      },
    });
    console.log('\nRecent 5 jobs:');
    recentJobs.forEach((job) => {
      console.log(`  ${job.tool} - ${job.status} - ${job.createdAt.toISOString()} - resultKey: ${job.resultKey ? 'yes' : 'no'}`);
    });

    // Test the stats query
    console.log('\n\nTesting stats query (like API)...');
    const statsQuery = await prisma.job.groupBy({
      by: ['tool'],
      _count: { id: true },
    });
    console.log(`Stats query returned ${statsQuery.length} tools`);
    statsQuery.forEach((stat) => {
      console.log(`  ${stat.tool}: ${stat._count.id}`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkJobs();

