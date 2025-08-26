import { Router, Response } from 'express';
import { prisma } from '../db/client';
import { authenticate, AuthRequest } from '../middleware/auth';

export const progressRoutes = Router();

progressRoutes.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  const [subjectProgress, streak, recentSessions, achievements] = await Promise.all([
    prisma.subjectProgress.findMany({
      where: { userId: req.user!.id },
      include: { subject: true },
    }),
    prisma.studyStreak.findUnique({ where: { userId: req.user!.id } }),
    prisma.examSession.findMany({
      where: { userId: req.user!.id, status: 'COMPLETED' },
      orderBy: { completedAt: 'desc' },
      take: 10,
      include: { exam: { select: { title: true, type: true } } },
    }),
    prisma.userAchievement.findMany({
      where: { userId: req.user!.id },
      include: { achievement: true },
    }),
  ]);
  return res.json({ data: { subjectProgress, streak, recentSessions, achievements } });
});

progressRoutes.get('/leaderboard', authenticate, async (_req: AuthRequest, res: Response) => {
  const top = await prisma.examSession.groupBy({
    by: ['userId'],
    where: { status: 'COMPLETED' },
    _avg: { score: true },
    _count: { id: true },
    orderBy: { _avg: { score: 'desc' } },
    take: 20,
  });
  const userIds = top.map(t => t.userId);
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, name: true, school: true, region: true },
  });
  const result = top.map(t => ({
    ...users.find(u => u.id === t.userId),
    avgScore: Math.round((t._avg.score ?? 0) * 10) / 10,
    totalExams: t._count.id,
  }));
  return res.json({ data: result });
});