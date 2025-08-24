import { Router, Request, Response } from 'express';
import { prisma } from '../db/client';
import { authenticate, AuthRequest } from '../middleware/auth';

export const examRoutes = Router();

examRoutes.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { type, stream, year } = req.query;
    const where: any = { isPublished: true };
    if (type) where.type = type;
    if (stream) where.stream = stream;
    if (year) where.year = parseInt(year as string);

    const exams = await prisma.exam.findMany({
      where,
      include: { subjects: { include: { subject: true, _count: { select: { questions: true } } } } },
      orderBy: { year: 'desc' },
    });
    return res.json({ data: exams });
  } catch (e: any) {
    console.error('❌ Exams error:', e.message);
    return res.status(500).json({ error: 'Failed to fetch exams', detail: e.message });
  }
});

examRoutes.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const exam = await prisma.exam.findUnique({
      where: { id: req.params.id },
      include: {
        subjects: {
          include: {
            subject: true,
            questions: { include: { question: true }, orderBy: { order: 'asc' } },
          },
          orderBy: { order: 'asc' },
        },
      },
    });
    if (!exam) return res.status(404).json({ error: 'Not found' });
    if (exam.isPremium && !req.user!.isPremium) {
      return res.status(403).json({ error: 'Premium required', upgrade: true });
    }
    return res.json({ data: exam });
  } catch (e: any) {
    console.error('❌ Exam details error:', e.message);
    return res.status(500).json({ error: 'Failed to fetch exam details', detail: e.message });
  }
});