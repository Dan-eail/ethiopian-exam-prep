import { GoogleGenerativeAI } from '@google/generative-ai';
import { Question, Subject } from '@prisma/client';

const genAI = process.env.GOOGLE_AI_API_KEY 
  ? new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY) 
  : null;

type QuestionWithSubject = Question & { subject: Subject };

const HINT_PROMPTS: Record<string, (q: QuestionWithSubject) => string> = {
  STEP_HINT: (q) => `You are an expert Ethiopian high school tutor helping a student prepare for the EUEE (Ethiopian University Entrance Examination).

Subject: ${q.subject.name}
Topic: ${q.topic}${q.subtopic ? ' / ' + q.subtopic : ''}

Question:
${q.questionText}

Options:
A) ${(q.options as any).A}
B) ${(q.options as any).B}
C) ${(q.options as any).C}
D) ${(q.options as any).D}

Give ONE helpful hint that nudges the student toward the answer WITHOUT revealing it. The hint should:
- Point to the key concept or formula needed
- Be 2-3 sentences maximum
- Be encouraging and clear
- Not mention the correct answer letter

Respond only with the hint text.`,

  FULL_EXPLANATION: (q) => `You are an expert Ethiopian high school tutor. A student got this EUEE question wrong and needs a full explanation.

Subject: ${q.subject.name} | Topic: ${q.topic}
Difficulty: ${q.difficulty}

Question:
${q.questionText}

Options:
A) ${(q.options as any).A}
B) ${(q.options as any).B}
C) ${(q.options as any).C}
D) ${(q.options as any).D}

Correct Answer: ${q.correctAnswer}) ${(q.options as any)[q.correctAnswer]}

Write a complete step-by-step explanation:
1. Why the correct answer is right (show full working if math/science)
2. Why each wrong option is incorrect
3. The key concept to remember for similar questions

Use clear formatting. If it involves calculation, show each step. Keep it under 400 words.`,

  SIMILAR_EXAMPLE: (q) => `You are an expert Ethiopian high school tutor preparing students for the EUEE.

Subject: ${q.subject.name} | Topic: ${q.topic}

The student is practicing this type of question:
"${q.questionText}"

Create ONE new practice question that tests the same concept but with different numbers/scenarios. Format exactly like this:

**Practice Question:**
[your question here]

A) [option]
B) [option]  
C) [option]
D) [option]

**Answer:** [letter]

**Solution:** [brief working/explanation]`,

  CONCEPT_REVIEW: (q) => `You are an expert Ethiopian high school tutor. A student needs a concept review for their EUEE preparation.

Subject: ${q.subject.name}
Topic: ${q.topic}${q.subtopic ? ' / ' + q.subtopic : ''}

They are studying questions like:
"${q.questionText}"

Write a concise concept review covering:
1. **Core concept**: What is this topic about? (2-3 sentences)
2. **Key formula/rule**: The most important formula or rule to remember
3. **Common mistakes**: What students often get wrong on the EUEE
4. **Memory tip**: A simple trick to remember this concept

Keep it under 300 words. Use simple language suitable for Ethiopian grade 11-12 students.`,
};

export const aiService = {
  async generateHint({
    question,
    hintType,
    userId,
  }: {
    question: QuestionWithSubject;
    hintType: string;
    userId: string;
  }) {
    const promptFn = HINT_PROMPTS[hintType];
    if (!promptFn) throw new Error('Unknown hint type');

    const prompt = promptFn(question);

    try {
      if (!genAI) {
        throw new Error('GOOGLE_AI_API_KEY is not configured');
      }

      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(prompt);
      const response = result.response.text();

      return { 
        prompt, 
        response, 
        tokensUsed: 0, // Gemini SDK doesn't return total tokens easily in simple calls
        hintType 
      };
    } catch (error: any) {
      console.error('❌ Gemini AI Hint Generation Error:', error.message);
      
      // Fallback for missing/invalid API key
      if (error.message.includes('key') || error.message.includes('API_KEY')) {
        return {
          prompt,
          response: "AI tutor is temporarily offline because the Google AI API key is not configured. Please get a free key at https://aistudio.google.com/ and add it to the .env file.",
          tokensUsed: 0,
          hintType
        };
      }
      
      throw error;
    }
  },
};