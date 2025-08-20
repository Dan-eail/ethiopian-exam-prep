import { Router, Response } from 'express';
import { prisma } from '../db/client';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';
import { z } from 'zod';

export const adminRoutes = Router();
adminRoutes.use(authenticate, requireAdmin);

// Create question
adminRoutes.post('/questions', async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    subjectId: z.string(),
    year: z.number().optional(),
    yearGc: z.number().optional(),
    topic: z.string(),
    subtopic: z.string().optional(),
    difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
    questionText: z.string().min(5),
    options: z.object({ A: z.string(), B: z.string(), C: z.string(), D: z.string() }),
    correctAnswer: z.enum(['A', 'B', 'C', 'D']),
    explanation: z.string().optional(),
    tags: z.array(z.string()).default([]),
    isVerified: z.boolean().default(false),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const q = await prisma.question.create({ data: parsed.data });
  return res.status(201).json({ data: q });
});

// Bulk verify questions
adminRoutes.patch('/questions/verify', async (req: AuthRequest, res: Response) => {
  const { ids } = req.body as { ids: string[] };
  await prisma.question.updateMany({ where: { id: { in: ids } }, data: { isVerified: true } });
  return res.json({ success: true, count: ids.length });
});

// Create exam
adminRoutes.post('/exams', async (req: AuthRequest, res: Response) => {
  const { title, description, type, year, stream, duration, isPremium, subjects } = req.body;
  const exam = await prisma.exam.create({
    data: {
      title, description, type, year, stream, duration: duration ?? 180, isPremium: isPremium ?? false,
      subjects: {
        create: await Promise.all(subjects.map(async (s: any, i: number) => ({
          order: i,
          subject: { connect: { id: s.subjectId } },
          questions: {
            create: s.questionIds.map((qId: string, j: number) => ({
              order: j,
              question: { connect: { id: qId } },
            })),
          },
        }))),
      },
    },
    include: { subjects: { include: { subject: true } } },
  });
  return res.status(201).json({ data: exam });
});

// Publish exam
adminRoutes.patch('/exams/:id/publish', async (req: AuthRequest, res: Response) => {
  const exam = await prisma.exam.update({ where: { id: req.params.id }, data: { isPublished: true } });
  return res.json({ data: exam });
});

// Stats dashboard
adminRoutes.get('/stats', async (_req: AuthRequest, res: Response) => {
  const [users, questions, sessions, hints] = await Promise.all([
    prisma.user.count(),
    prisma.question.count({ where: { isVerified: true } }),
    prisma.examSession.count({ where: { status: 'COMPLETED' } }),
    prisma.aiHint.count(),
  ]);
  return res.json({ data: { users, questions, sessions, hintsGenerated: hints } });
});