import { PrismaClient, Difficulty } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const prisma = new PrismaClient();

async function main() {
  const filePath = path.join(__dirname, '../../../../questions_bank.json');
  if (!fs.existsSync(filePath)) {
    console.error('Question bank file not found at:', filePath);
    return;
  }

  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const questions = data.questions;

  console.log(`🚀 Starting import of ${questions.length} questions...`);

  // Cache subjects to avoid repeated lookups
  const subjects = await prisma.subject.findMany();
  const subjectMap = new Map(subjects.map(s => [s.name.toLowerCase(), s.id]));

  let count = 0;
  for (const q of questions) {
    const subjectId = subjectMap.get(q.subject.toLowerCase());
    
    if (!subjectId) {
      console.warn(`⚠️ Subject "${q.subject}" not found in database. Skipping question: ${q.questionText.substring(0, 30)}...`);
      continue;
    }

    try {
      await prisma.question.create({
        data: {
          subjectId,
          topic: q.topic,
          subtopic: q.subtopic,
          yearGc: q.yearGc,
          difficulty: q.difficulty as Difficulty,
          questionText: q.questionText,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          tags: q.tags || [],
          isVerified: true
        }
      });
      count++;
    } catch (error) {
      console.error(`❌ Failed to import question: ${q.questionText.substring(0, 30)}...`, error);
    }
  }

  console.log(`✅ Successfully imported ${count} questions!`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
