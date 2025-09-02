import { prisma } from '../db/client';
import { ExamSession, StudentAnswer } from '@prisma/client';

type SessionWithAnswers = ExamSession & {
  answers: (StudentAnswer & { question?: any })[];
};

export const progressService = {
  async updateAfterSession(userId: string, session: SessionWithAnswers) {
    // Group answers by subject
    const bySubject: Record<string, { correct: number; total: number; topics: Record<string, { correct: number; total: number }> }> = {};

    for (const answer of session.answers) {
      const question = await prisma.question.findUnique({
        where: { id: answer.questionId },
        select: { subjectId: true, topic: true },
      });
      if (!question) continue;

      if (!bySubject[question.subjectId]) {
        bySubject[question.subjectId] = { correct: 0, total: 0, topics: {} };
      }
      bySubject[question.subjectId].total++;
      if (answer.isCorrect) bySubject[question.subjectId].correct++;

      if (!bySubject[question.subjectId].topics[question.topic]) {
        bySubject[question.subjectId].topics[question.topic] = { correct: 0, total: 0 };
      }
      bySubject[question.subjectId].topics[question.topic].total++;
      if (answer.isCorrect) bySubject[question.subjectId].topics[question.topic].correct++;
    }

    // Update SubjectProgress for each subject
    for (const [subjectId, data] of Object.entries(bySubject)) {
      const existing = await prisma.subjectProgress.findUnique({
        where: { userId_subjectId: { userId, subjectId } },
      });

      const newTotal = (existing?.totalAttempted ?? 0) + data.total;
      const newCorrect = (existing?.totalCorrect ?? 0) + data.correct;
      const newAvg = newTotal > 0 ? (newCorrect / newTotal) * 100 : 0;

      // Identify weak/strong topics (below/above 60%)
      const strongTopics = Object.entries(data.topics)
        .filter(([, t]) => t.total > 0 && t.correct / t.total >= 0.6)
        .map(([topic]) => topic);
      const weakTopics = Object.entries(data.topics)
        .filter(([, t]) => t.total > 0 && t.correct / t.total < 0.6)
        .map(([topic]) => topic);

      await prisma.subjectProgress.upsert({
        where: { userId_subjectId: { userId, subjectId } },
        update: {
          totalAttempted: newTotal,
          totalCorrect: newCorrect,
          averageScore: Math.round(newAvg * 10) / 10,
          strongTopics: [...new Set([...(existing?.strongTopics ?? []), ...strongTopics])],
          weakTopics: [...new Set([...(existing?.weakTopics ?? []), ...weakTopics])],
          lastPracticed: new Date(),
        },
        create: {
          userId, subjectId,
          totalAttempted: data.total,
          totalCorrect: data.correct,
          averageScore: Math.round((data.correct / data.total) * 1000) / 10,
          strongTopics,
          weakTopics,
          lastPracticed: new Date(),
        },
      });
    }

    // Update streak
    await this.updateStreak(userId);

    // Check achievements
    await this.checkAchievements(userId);
  },

  async updateStreak(userId: string) {
    const streak = await prisma.studyStreak.findUnique({ where: { userId } });
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (!streak) {
      await prisma.studyStreak.create({ data: { userId, currentStreak: 1, longestStreak: 1, lastStudied: now, totalDays: 1 } });
      return;
    }

    const last = streak.lastStudied ? new Date(streak.lastStudied) : null;
    const lastDay = last ? new Date(last.getFullYear(), last.getMonth(), last.getDate()) : null;
    const diffDays = lastDay ? Math.floor((today.getTime() - lastDay.getTime()) / 86400000) : 999;

    let newStreak = streak.currentStreak;
    let totalDays = streak.totalDays;

    if (diffDays === 0) {
      // Already studied today
    } else if (diffDays === 1) {
      newStreak += 1;
      totalDays += 1;
    } else {
      newStreak = 1;
      totalDays += 1;
    }

    await prisma.studyStreak.update({
      where: { userId },
      data: {
        currentStreak: newStreak,
        longestStreak: Math.max(newStreak, streak.longestStreak),
        lastStudied: now,
        totalDays,
      },
    });
  },

  async checkAchievements(userId: string) {
    const [sessions, streak, progress] = await Promise.all([
      prisma.examSession.count({ where: { userId, status: 'COMPLETED' } }),
      prisma.studyStreak.findUnique({ where: { userId } }),
      prisma.subjectProgress.findMany({ where: { userId } }),
    ]);

    const toAward: string[] = [];

    if (sessions === 1) toAward.push('FIRST_EXAM');
    if (sessions >= 10) toAward.push('TEN_EXAMS');
    if (sessions >= 50) toAward.push('FIFTY_EXAMS');
    if ((streak?.currentStreak ?? 0) >= 7) toAward.push('WEEK_STREAK');
    if ((streak?.currentStreak ?? 0) >= 30) toAward.push('MONTH_STREAK');
    if (progress.some(p => p.averageScore >= 90)) toAward.push('TOP_SCORER');
    if (progress.length >= 5) toAward.push('ALL_ROUNDER');

    for (const key of toAward) {
      const achievement = await prisma.achievement.findUnique({ where: { key } });
      if (!achievement) continue;
      await prisma.userAchievement.upsert({
        where: { userId_achievementId: { userId, achievementId: achievement.id } },
        update: {},
        create: { userId, achievementId: achievement.id },
      });
    }
  },
};