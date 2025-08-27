import { Router, Response } from 'express';
import { prisma } from '../db/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { z } from 'zod';
import { progressService } from '../services/progressService';

export const sessionRoutes = Router();

// POST /sessions — start a session
sessionRoutes.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { examId, totalQuestions: reqTotal } = req.body;
    
    let totalQuestions = reqTotal || 10;
    
    if (examId) {
      const exam = await prisma.exam.findUnique({
        where: { id: examId },
        include: { subjects: { include: { questions: true } } },
      });
      if (!exam) return res.status(404).json({ error: 'Exam not found' });
      totalQuestions = exam.subjects.reduce((s, sub) => s + sub.questions.length, 0);
    }

    const session = await prisma.examSession.create({
      data: { 
        userId: req.user!.id, 
        examId: examId || null, 
        totalQuestions 
      },
    });
    return res.status(201).json({ data: session });
  } catch (e: any) {
    console.error('❌ Session creation error:', e.message);
    return res.status(500).json({ error: 'Failed to start session', detail: e.message });
  }
});

// POST /sessions/:id/answer — submit one answer
sessionRoutes.post('/:id/answer', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const answerSchema = z.object({
      questionId: z.string(),
      selectedOption: z.enum(['A','B','C','D']).nullable(),
      timeSpentSec: z.number().optional(),
    });
    const parsed = answerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const session = await prisma.examSession.findUnique({ where: { id: req.params.id } });
    if (!session || session.userId !== req.user!.id) return res.status(403).json({ error: 'Not your session' });
    if (session.status !== 'IN_PROGRESS') return res.status(400).json({ error: 'Session not active' });

    const question = await prisma.question.findUnique({ where: { id: parsed.data.questionId } });
    if (!question) return res.status(404).json({ error: 'Question not found' });

    const isCorrect = parsed.data.selectedOption !== null
      ? parsed.data.selectedOption === question.correctAnswer
      : false;

    const answer = await prisma.studentAnswer.upsert({
      where: { sessionId_questionId: { sessionId: req.params.id, questionId: parsed.data.questionId } },
      update: { selectedOption: parsed.data.selectedOption, isCorrect, timeSpentSec: parsed.data.timeSpentSec },
      create: { userId: req.user!.id, sessionId: req.params.id, ...parsed.data, isCorrect },
    });

    return res.json({ data: answer, correctAnswer: question.correctAnswer, isCorrect });
  } catch (e: any) {
    console.error('❌ Answer submission error:', e.message);
    return res.status(500).json({ error: 'Failed to submit answer', detail: e.message });
  }
});

// POST /sessions/:id/complete
sessionRoutes.post('/:id/complete', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const session = await prisma.examSession.findUnique({
      where: { id: req.params.id },
      include: { answers: true, exam: { include: { subjects: { include: { questions: true } } } } },
    });
    if (!session || session.userId !== req.user!.id) return res.status(403).json({ error: 'Not your session' });

    const correct = session.answers.filter(a => a.isCorrect).length;
    const score = session.totalQuestions > 0 ? (correct / session.totalQuestions) * 100 : 0;
    const timeSpentSec = req.body.timeSpentSec ?? null;

    const updated = await prisma.examSession.update({
      where: { id: req.params.id },
      data: { status: 'COMPLETED', score, completedAt: new Date(), timeSpentSec },
    });

    await progressService.updateAfterSession(req.user!.id, session);

    return res.json({ data: updated, result: { correct, total: session.totalQuestions, score: Math.round(score * 10) / 10, timeSpentSec } });
  } catch (e: any) {
    console.error('❌ Session completion error:', e.message);
    return res.status(500).json({ error: 'Failed to complete session', detail: e.message });
  }
});

// GET /sessions/:id/result
sessionRoutes.get('/:id/result', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const session = await prisma.examSession.findUnique({
      where: { id: req.params.id },
      include: {
        answers: { include: { question: { include: { subject: true } } } },
        exam: true,
      },
    });
    if (!session || session.userId !== req.user!.id) return res.status(403).json({ error: 'Forbidden' });
    return res.json({ data: session });
  } catch (e: any) {
    console.error('❌ Result fetch error:', e.message);
    return res.status(500).json({ error: 'Failed to fetch result', detail: e.message });
  }
});

// GET /sessions/mine
sessionRoutes.get('/mine', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const sessions = await prisma.examSession.findMany({
      where: { userId: req.user!.id },
      include: { exam: { select: { title: true, type: true } } },
      orderBy: { startedAt: 'desc' },
      take: 20,
    });
    return res.json({ data: sessions });
  } catch (e: any) {
    console.error('❌ Session history error:', e.message);
    return res.status(500).json({ error: 'Failed to fetch history', detail: e.message });
  }
});