import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding EUEE Prep database...');

  // ── ACHIEVEMENTS ──────────────────────────────────────────────
  const achievements = [
    { key: 'FIRST_EXAM', title: 'First Step', description: 'Complete your first exam', iconEmoji: '🎯', xpReward: 100 },
    { key: 'TEN_EXAMS', title: 'On a Roll', description: 'Complete 10 exams', iconEmoji: '🔥', xpReward: 300 },
    { key: 'FIFTY_EXAMS', title: 'Exam Machine', description: 'Complete 50 exams', iconEmoji: '⚡', xpReward: 1000 },
    { key: 'WEEK_STREAK', title: '7-Day Streak', description: 'Study 7 days in a row', iconEmoji: '📅', xpReward: 200 },
    { key: 'MONTH_STREAK', title: 'Unstoppable', description: 'Study 30 days in a row', iconEmoji: '🏆', xpReward: 1500 },
    { key: 'TOP_SCORER', title: 'Top Scorer', description: 'Score 90%+ in any subject', iconEmoji: '⭐', xpReward: 500 },
    { key: 'ALL_ROUNDER', title: 'All Rounder', description: 'Practice in 5+ subjects', iconEmoji: '🌟', xpReward: 400 },
  ];

  for (const a of achievements) {
    await prisma.achievement.upsert({ where: { key: a.key }, update: {}, create: a });
  }
  console.log(`  ✓ ${achievements.length} achievements`);

  // ── SUBJECTS ──────────────────────────────────────────────────
  const subjects = [
    { name: 'Mathematics (Natural)', nameAm: 'ሂሳብ (ለተፈጥሮ ሳይንስ)', code: 'MATH_NAT', stream: 'natural', iconEmoji: '📐', color: '#3B82F6' },
    { name: 'Mathematics (Social)', nameAm: 'ሂሳብ (ለማህበራዊ ሳይንስ)', code: 'MATH_SOC', stream: 'social', iconEmoji: '📉', color: '#60A5FA' },
    { name: 'Physics', nameAm: 'ፊዚክስ', code: 'PHYS', stream: 'natural', iconEmoji: '⚛️', color: '#8B5CF6' },
    { name: 'Chemistry', nameAm: 'ኬሚስትሪ', code: 'CHEM', stream: 'natural', iconEmoji: '🧪', color: '#10B981' },
    { name: 'Biology', nameAm: 'ባዮሎጂ', code: 'BIO', stream: 'natural', iconEmoji: '🧬', color: '#059669' },
    { name: 'English', nameAm: 'እንግሊዝኛ', code: 'ENG', stream: 'both', iconEmoji: '📖', color: '#F59E0B' },
    { name: 'Amharic', nameAm: 'አማርኛ', code: 'AMHARIC', stream: 'both', iconEmoji: '🇪🇹', color: '#EF4444' },
    { name: 'Economics', nameAm: 'ኢኮኖሚክስ', code: 'ECON', stream: 'social', iconEmoji: '📊', color: '#06B6D4' },
    { name: 'History', nameAm: 'ታሪክ', code: 'HIST', stream: 'social', iconEmoji: '📜', color: '#D97706' },
    { name: 'Geography', nameAm: 'ጂኦግራፊ', code: 'GEOG', stream: 'social', iconEmoji: '🌍', color: '#16A34A' },
    { name: 'Civics', nameAm: 'ሲቪክስ', code: 'CIVICS', stream: 'both', iconEmoji: '⚖️', color: '#DC2626' },
  ];

  const subjectMap: Record<string, string> = {};
  for (const s of subjects) {
    const sub = await prisma.subject.upsert({ where: { code: s.code }, update: {}, create: s });
    subjectMap[s.code] = sub.id;
    console.log(`  ✓ Subject: ${s.name}`);
  }

  // ── QUESTIONS ─────────────────────────────────────────────────
  const questions = [
    // MATH
    {
      subjectId: subjectMap['MATH_NAT'], yearGc: 2022, topic: 'Algebra', subtopic: 'Quadratic Equations',
      difficulty: 'MEDIUM' as const,
      questionText: 'If the roots of the equation x² - 5x + k = 0 are equal, what is the value of k?',
      options: { A: '25/4', B: '5/2', C: '25', D: '5' },
      correctAnswer: 'A',
      explanation: 'For equal roots, discriminant = 0. So b² - 4ac = 0. Here: 25 - 4k = 0, so k = 25/4.',
      tags: ['quadratic', 'discriminant'], isVerified: true,
    },
    {
      subjectId: subjectMap['MATH_NAT'], yearGc: 2021, topic: 'Trigonometry', subtopic: 'Basic Ratios',
      difficulty: 'EASY' as const,
      questionText: 'What is the value of sin²(30°) + cos²(30°)?',
      options: { A: '0', B: '1/2', C: '1', D: '√3/2' },
      correctAnswer: 'C',
      explanation: 'By the Pythagorean identity, sin²θ + cos²θ = 1 for all values of θ.',
      tags: ['trigonometry', 'identity'], isVerified: true,
    },
    {
      subjectId: subjectMap['MATH_NAT'], yearGc: 2023, topic: 'Calculus', subtopic: 'Differentiation',
      difficulty: 'HARD' as const,
      questionText: 'If f(x) = x³ - 3x² + 2x, find f\'(2).',
      options: { A: '2', B: '0', C: '4', D: '-2' },
      correctAnswer: 'A',
      explanation: 'f\'(x) = 3x² - 6x + 2. At x=2: f\'(2) = 3(4) - 6(2) + 2 = 12 - 12 + 2 = 2.',
      tags: ['calculus', 'derivatives'], isVerified: true,
    },
    // PHYSICS
    {
      subjectId: subjectMap['PHYS'], yearGc: 2022, topic: 'Mechanics', subtopic: 'Newton\'s Laws',
      difficulty: 'MEDIUM' as const,
      questionText: 'A 5 kg object accelerates at 3 m/s². What is the net force acting on it?',
      options: { A: '10 N', B: '15 N', C: '8 N', D: '1.67 N' },
      correctAnswer: 'B',
      explanation: 'By Newton\'s 2nd law: F = ma = 5 kg × 3 m/s² = 15 N.',
      tags: ['newton', 'force', 'mechanics'], isVerified: true,
    },
    {
      subjectId: subjectMap['PHYS'], yearGc: 2021, topic: 'Waves', subtopic: 'Wave Properties',
      difficulty: 'MEDIUM' as const,
      questionText: 'A wave has a frequency of 200 Hz and a wavelength of 2 m. What is its speed?',
      options: { A: '100 m/s', B: '400 m/s', C: '200 m/s', D: '0.01 m/s' },
      correctAnswer: 'B',
      explanation: 'Wave speed v = frequency × wavelength = 200 Hz × 2 m = 400 m/s.',
      tags: ['waves', 'frequency', 'speed'], isVerified: true,
    },
    // CHEMISTRY
    {
      subjectId: subjectMap['CHEM'], yearGc: 2022, topic: 'Atomic Structure', subtopic: 'Electron Configuration',
      difficulty: 'MEDIUM' as const,
      questionText: 'How many electrons can the third shell (n=3) of an atom hold?',
      options: { A: '8', B: '18', C: '32', D: '2' },
      correctAnswer: 'B',
      explanation: 'Maximum electrons in shell n = 2n². For n=3: 2(3²) = 18 electrons.',
      tags: ['atomic structure', 'electron shells'], isVerified: true,
    },
    {
      subjectId: subjectMap['CHEM'], yearGc: 2023, topic: 'Chemical Bonding', subtopic: 'Ionic Bonds',
      difficulty: 'EASY' as const,
      questionText: 'Which of the following is an ionic compound?',
      options: { A: 'H₂O', B: 'CO₂', C: 'NaCl', D: 'CH₄' },
      correctAnswer: 'C',
      explanation: 'NaCl (sodium chloride) is formed by electron transfer from Na to Cl, creating ions Na⁺ and Cl⁻. The others are covalent compounds.',
      tags: ['ionic', 'bonding'], isVerified: true,
    },
    // BIOLOGY
    {
      subjectId: subjectMap['BIO'], yearGc: 2022, topic: 'Cell Biology', subtopic: 'Cell Organelles',
      difficulty: 'EASY' as const,
      questionText: 'Which organelle is known as the "powerhouse of the cell"?',
      options: { A: 'Nucleus', B: 'Ribosome', C: 'Mitochondria', D: 'Golgi apparatus' },
      correctAnswer: 'C',
      explanation: 'Mitochondria produce ATP through cellular respiration, providing energy for all cellular activities. Hence they are called the powerhouse of the cell.',
      tags: ['organelles', 'mitochondria'], isVerified: true,
    },
    {
      subjectId: subjectMap['BIO'], yearGc: 2021, topic: 'Genetics', subtopic: 'Mendelian Genetics',
      difficulty: 'HARD' as const,
      questionText: 'A tall plant (TT) is crossed with a short plant (tt). What percentage of the offspring will be tall?',
      options: { A: '25%', B: '50%', C: '75%', D: '100%' },
      correctAnswer: 'D',
      explanation: 'TT × tt produces all Tt offspring. Since T (tall) is dominant over t (short), all Tt plants are tall. So 100% are tall.',
      tags: ['genetics', 'mendel', 'dominance'], isVerified: true,
    },
    // ENGLISH
    {
      subjectId: subjectMap['ENG'], yearGc: 2023, topic: 'Grammar', subtopic: 'Tenses',
      difficulty: 'EASY' as const,
      questionText: 'Choose the correct sentence:',
      options: {
        A: 'She have been studying since morning.',
        B: 'She has been studying since morning.',
        C: 'She had been studying since morning.',
        D: 'She is studying since morning.'
      },
      correctAnswer: 'B',
      explanation: '"Has been studying" is the present perfect continuous tense, correct with "since" to describe an action that started in the past and is still ongoing.',
      tags: ['grammar', 'tenses', 'present perfect'], isVerified: true,
    },
    {
      subjectId: subjectMap['ENG'], yearGc: 2022, topic: 'Reading Comprehension', subtopic: 'Vocabulary',
      difficulty: 'MEDIUM' as const,
      questionText: 'What is the meaning of the word "ubiquitous"?',
      options: { A: 'Rare and hard to find', B: 'Present everywhere', C: 'Extremely large', D: 'Moving quickly' },
      correctAnswer: 'B',
      explanation: '"Ubiquitous" means present, appearing, or found everywhere. Example: Smartphones have become ubiquitous in modern life.',
      tags: ['vocabulary', 'reading'], isVerified: true,
    },
    // ECONOMICS
    {
      subjectId: subjectMap['ECON'], yearGc: 2022, topic: 'Supply and Demand', subtopic: 'Market Equilibrium',
      difficulty: 'MEDIUM' as const,
      questionText: 'When the price of a good rises, what typically happens to the quantity supplied?',
      options: { A: 'It falls', B: 'It stays the same', C: 'It rises', D: 'It becomes zero' },
      correctAnswer: 'C',
      explanation: 'According to the Law of Supply, when prices rise, producers are incentivized to supply more of the good, so quantity supplied increases.',
      tags: ['supply', 'demand', 'law of supply'], isVerified: true,
    },
  ];

  let qCount = 0;
  for (const q of questions) {
    await prisma.question.create({ data: q });
    qCount++;
  }
  console.log(`  ✓ ${qCount} questions`);

  // ── SAMPLE EXAM ───────────────────────────────────────────────
  const allQs = await prisma.question.findMany({ take: 10 });
  const mathSubject = await prisma.subject.findUnique({ where: { code: 'MATH_NAT' } });
  const physSubject = await prisma.subject.findUnique({ where: { code: 'PHYS' } });
  const mathQs = allQs.filter(q => q.subjectId === subjectMap['MATH_NAT']);
  const physQs = allQs.filter(q => q.subjectId === subjectMap['PHYS']);

  if (mathSubject && physSubject && mathQs.length > 0) {
    const exam = await prisma.exam.create({
      data: {
        title: '2022 EUEE Mock Exam — Natural Science',
        description: 'Practice exam based on 2022 EUEE past papers for Natural Science stream students.',
        type: 'PAST_PAPER',
        year: 2022,
        stream: 'natural',
        duration: 180,
        isPublished: true,
        isPremium: false,
        subjects: {
          create: [
            {
              order: 0,
              subject: { connect: { id: mathSubject.id } },
              questions: {
                create: mathQs.slice(0, 3).map((q, i) => ({ order: i, question: { connect: { id: q.id } } })),
              },
            },
            {
              order: 1,
              subject: { connect: { id: physSubject.id } },
              questions: {
                create: physQs.slice(0, 2).map((q, i) => ({ order: i, question: { connect: { id: q.id } } })),
              },
            },
          ],
        },
      },
    });
    console.log(`  ✓ Sample exam: ${exam.title}`);
  }

  // ── USERS ─────────────────────────────────────────────────────
  const hash = await bcrypt.hash('test1234', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@eueeprep.et' },
    update: {},
    create: {
      email: 'admin@eueeprep.et', name: 'Admin', passwordHash: hash,
      role: 'ADMIN', isVerified: true,
    },
  });
  await prisma.studyStreak.upsert({ where: { userId: admin.id }, update: {}, create: { userId: admin.id } });

  const student = await prisma.user.upsert({
    where: { email: 'student@eueeprep.et' },
    update: {},
    create: {
      email: 'student@eueeprep.et', name: 'Abebe Kebede', passwordHash: hash,
      role: 'STUDENT', grade: 12, stream: 'natural', school: 'Addis Ababa Preparatory School',
      region: 'Addis Ababa', isVerified: true, isPremium: true,
    },
  });
  await prisma.studyStreak.upsert({ where: { userId: student.id }, update: {}, create: { userId: student.id, currentStreak: 5, longestStreak: 5, totalDays: 5 } });

  console.log('  ✓ Users seeded:');
  console.log('    admin@eueeprep.et / test1234 (ADMIN)');
  console.log('    student@eueeprep.et / test1234 (STUDENT, Premium)');
  console.log('\n✅ Seed complete!');
}

main().catch(console.error).finally(() => prisma.$disconnect());