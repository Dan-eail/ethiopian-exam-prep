import { Router, Response } from 'express';
import { prisma } from '../db/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { aiService } from '../services/aiService';
import { redis } from '../db/redis';
import { z } from 'zod';

export const hintRoutes = Router();

const FREE_HINTS_PER_DAY = 3;

hintRoutes.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({
      questionId: z.string(),
      hintType: z.enum(['STEP_HINT', 'FULL_EXPLANATION', 'SIMILAR_EXAMPLE', 'CONCEPT_REVIEW']),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const { questionId, hintType } = parsed.data;
    const userId = req.user!.id;

    // Rate-limit free users: 3 hints/day
    if (!req.user!.isPremium) {
      const key = `hints:${userId}:${new Date().toISOString().split('T')[0]}`;
      const count = parseInt(await redis.get(key) || '0');
      if (count >= FREE_HINTS_PER_DAY) {
        return res.status(429).json({ error: 'Daily hint limit reached. Upgrade to Premium for unlimited AI hints.', upgrade: true });
      }
      await redis.setex(key, 86400, String(count + 1));
    }

    // Check cache for same user+question+type
    const cacheKey = `hint:${questionId}:${hintType}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json({ data: JSON.parse(cached), cached: true });
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: { subject: true },
    });
    if (!question) return res.status(404).json({ error: 'Question not found' });

    const hint = await aiService.generateHint({ question, hintType, userId });

    // Cache hint for 24h (question-level, not user-level)
    await redis.setex(cacheKey, 86400, JSON.stringify(hint));

    // Log for analytics
    await prisma.aiHint.create({
      data: {
        userId,
        questionId,
        hintType,
        prompt: hint.prompt,
        response: hint.response,
        tokensUsed: hint.tokensUsed,
      },
    });

    return res.json({ data: hint });
  } catch (e: any) {
    console.error('❌ Hints route error:', e.message);
    return res.status(500).json({ error: 'Failed to generate AI hint', detail: e.message });
  }
});