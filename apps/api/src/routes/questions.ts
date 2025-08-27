import { Router, Request, Response } from 'express';
import { prisma } from '../db/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { z } from 'zod';

export const questionRoutes = Router();

const listSchema = z.object({
  subjectId: z.string().optional(),
  topic: z.string().optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional(),
  year: z.coerce.number().optional(),
  page: z.coerce.number().default(1),
  limit: z.coerce.number().default(20),
});

questionRoutes.get('/bookmarks/mine', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const bms = await prisma.bookmark.findMany({
      where: { userId: req.user!.id },
      include: { question: { include: { subject: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ data: bms });
  } catch (e: any) {
    console.error('❌ Bookmarks fetch error:', e.message);
    return res.status(500).json({ error: 'Failed to fetch bookmarks', detail: e.message });
  }
});

questionRoutes.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = listSchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const { subjectId, topic, difficulty, year, page, limit } = parsed.data;
    const where: any = { isVerified: true };
    if (subjectId) where.subjectId = subjectId;
    if (topic) where.topic = topic;
    if (difficulty) where.difficulty = difficulty;
    if (year) where.yearGc = year;
    const [total, questions] = await Promise.all([
      prisma.question.count({ where }),
      prisma.question.findMany({
        where, skip: (page - 1) * limit, take: limit,
        include: { subject: { select: { name: true, code: true } } },
        orderBy: { createdAt: 'desc' },
      }),
    ]);
    return res.json({ data: questions, meta: { total, page, limit, pages: Math.ceil(total / limit) } });
  } catch (e: any) {
    console.error('❌ Questions list error:', e.message);
    return res.status(500).json({ error: 'Failed to fetch questions', detail: e.message });
  }
});

questionRoutes.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const q = await prisma.question.findUnique({
      where: { id: req.params.id },
      include: { subject: { select: { name: true, code: true, color: true } } },
    });
    if (!q) return res.status(404).json({ error: 'Not found' });
    return res.json({ data: q });
  } catch (e: any) {
    console.error('❌ Question fetch error:', e.message);
    return res.status(500).json({ error: 'Failed to fetch question', detail: e.message });
  }
});

// Bookmark
questionRoutes.post('/:id/bookmark', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { note } = req.body;
    const bm = await prisma.bookmark.upsert({
      where: { userId_questionId: { userId: req.user!.id, questionId: req.params.id } },
      update: { note },
      create: { userId: req.user!.id, questionId: req.params.id, note },
    });
    return res.json({ data: bm });
  } catch (e: any) {
    console.error('❌ Bookmark create error:', e.message);
    return res.status(500).json({ error: 'Failed to bookmark question', detail: e.message });
  }
});

questionRoutes.delete('/:id/bookmark', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.bookmark.deleteMany({ where: { userId: req.user!.id, questionId: req.params.id } });
    return res.json({ success: true });
  } catch (e: any) {
    console.error('❌ Bookmark delete error:', e.message);
    return res.status(500).json({ error: 'Failed to remove bookmark', detail: e.message });
  }
});