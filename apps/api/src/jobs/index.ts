import cron from 'node-cron';
import { prisma } from '../db/client';

export function startJobs() {
  // Midnight: abandon stale in-progress sessions (>4h old)
  cron.schedule('0 0 * * *', async () => {
    const cutoff = new Date(Date.now() - 4 * 60 * 60 * 1000);
    const result = await prisma.examSession.updateMany({
      where: { status: 'IN_PROGRESS', startedAt: { lt: cutoff } },
      data: { status: 'ABANDONED' },
    });
    if (result.count > 0) console.log(`Abandoned ${result.count} stale sessions`);
  });

  console.log('⏰ Jobs started');
}