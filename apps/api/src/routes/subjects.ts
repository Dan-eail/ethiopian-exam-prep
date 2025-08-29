import { Router, Request, Response } from 'express';
import { prisma } from '../db/client';

export const subjectRoutes = Router();

subjectRoutes.get('/', async (_req: Request, res: Response) => {
  try {
    const subjects = await prisma.subject.findMany({ orderBy: { name: 'asc' } });
    return res.json({ data: subjects });
  } catch (e: any) {
    console.error('❌ Subjects error:', e.message);
    return res.status(500).json({ error: 'Failed to fetch subjects', detail: e.message });
  }
});

subjectRoutes.get('/:id/topics', async (req: Request, res: Response) => {
  try {
    const topics = await prisma.question.groupBy({
      by: ['topic'],
      where: { subjectId: req.params.id, isVerified: true },
      _count: { topic: true },
      orderBy: { topic: 'asc' },
    });
    return res.json({ data: topics.map(t => ({ topic: t.topic, count: t._count.topic })) });
  } catch (e: any) {
    console.error('❌ Topics error:', e.message);
    return res.status(500).json({ error: 'Failed to fetch topics', detail: e.message });
  }
});