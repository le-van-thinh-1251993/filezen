// Script to check files and jobs in database
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkData() {
  try {
    console.log('========================================');
    console.log('KIEM TRA DATABASE');
    console.log('========================================\n');

    // Check files
    const fileCount = await prisma.file.count();
    console.log(`📁 Total files: ${fileCount}`);

    if (fileCount > 0) {
      const recentFiles = await prisma.file.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          mimeType: true,
          createdAt: true,
          userId: true,
        },
      });
      console.log('\nRecent files:');
      recentFiles.forEach((f) => {
        console.log(`  - ${f.id.substring(0, 8)}... - ${f.mimeType} - ${f.createdAt.toISOString()}`);
      });
    } else {
      console.log('⚠️ No files found!');
      console.log('   → Files need to be uploaded first before jobs can be created');
    }

    // Check jobs
    const jobCount = await prisma.job.count();
    console.log(`\n📊 Total jobs: ${jobCount}`);

    if (jobCount > 0) {
      const byTool = await prisma.job.groupBy({
        by: ['tool'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      });
      console.log('\nJobs by tool:');
      byTool.forEach((stat) => {
        console.log(`  - ${stat.tool}: ${stat._count.id}`);
      });

      const byStatus = await prisma.job.groupBy({
        by: ['status'],
        _count: { id: true },
      });
      console.log('\nJobs by status:');
      byStatus.forEach((stat) => {
        console.log(`  - ${stat.status}: ${stat._count.id}`);
      });
    } else {
      console.log('⚠️ No jobs found!');
      console.log('\nNGUYEN NHAN CO THE:');
      console.log('1. Ban dang dung client-side tools (khong tao job)');
      console.log('2. Chua test voi job-based tools (co -job trong URL)');
      console.log('3. Co loi khi tao job (kiem tra console/network)');
      console.log('\nGIAI PHAP:');
      console.log('→ Test voi job-based tools:');
      console.log('  - /tools/pdf/merge-pdf-job');
      console.log('  - /tools/pdf/split-pdf-job');
      console.log('  - /tools/pdf/compress-pdf-job');
      console.log('  - /tools/image/resize-image-job');
      console.log('  - /tools/image/convert-image-job');
    }

    console.log('\n========================================');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkData();






