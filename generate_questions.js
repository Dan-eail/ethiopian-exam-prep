const fs = require('fs');
const path = require('path');

const subjects = [
  'Mathematics (Natural)',
  'Mathematics (Social)',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'Amharic',
  'Economics',
  'History',
  'Geography',
  'Civics'
];

const topicsBySubject = {
  'Mathematics (Natural)': ['Algebra', 'Calculus', 'Geometry', 'Statistics'],
  'Mathematics (Social)': ['Algebra', 'Business Math', 'Statistics', 'Probability'],
  'Physics': ['Mechanics', 'Thermodynamics', 'Electromagnetism', 'Optics'],
  'Chemistry': ['Organic', 'Inorganic', 'Physical', 'Analytical'],
  'Biology': ['Genetics', 'Cell Biology', 'Ecology', 'Human Anatomy'],
  'English': ['Grammar', 'Vocabulary', 'Reading', 'Writing'],
  'Amharic': ['Grammar', 'Literature', 'Vocabulary', 'Reading'],
  'Economics': ['Microeconomics', 'Macroeconomics', 'International Trade', 'Development'],
  'History': ['Ethiopian History', 'World History', 'African History', 'Ancient History'],
  'Geography': ['Physical Geography', 'Human Geography', 'Map Reading', 'Economic Geography'],
  'Civics': ['Democracy', 'Constitution', 'Human Rights', 'Ethics']
};

const difficulties = ['EASY', 'MEDIUM', 'HARD'];

function generateQuestions(count) {
  const questions = [];
  const countPerSubject = Math.ceil(count / subjects.length);
  
  for (const subject of subjects) {
    for (let i = 0; i < countPerSubject; i++) {
      const topic = topicsBySubject[subject][Math.floor(Math.random() * topicsBySubject[subject].length)];
      const subtopic = `Subtopic for ${topic} ${i + 1}`;
      const yearGc = 2010 + Math.floor(Math.random() * 14); // 2010 to 2023
      const difficulty = difficulties[Math.floor(Math.random() * difficulties.length)];
      
      const n1 = Math.floor(Math.random() * 50) + 1;
      const n2 = Math.floor(Math.random() * 50) + 1;
      const n3 = Math.floor(Math.random() * 50) + 1;
      
      const questionText = `This is a sample ${difficulty} question for ${subject} about ${topic}. If parameter A is ${n1} and parameter B is ${n2}, what is the expected result? (Sample Question #${i + 1})`;
      
      const correctAnswerIndex = Math.floor(Math.random() * 4);
      const labels = ['A', 'B', 'C', 'D'];
      const correctAnswer = labels[correctAnswerIndex];
      
      const options = {
        A: `Option A (${n1 + n2})`,
        B: `Option B (${n1 * n2})`,
        C: `Option C (${n1 - n2})`,
        D: `Option D (${n2 - n1})`
      };
      
      // Override correct option with a distinct correct value
      options[correctAnswer] = `Correct Answer for Q${i+1}`;
      
      const explanation = `The correct answer is ${correctAnswer} because it follows the principles of ${topic} in ${subject}.`;
      
      questions.push({
        subject,
        yearGc,
        topic,
        subtopic,
        difficulty,
        questionText,
        options,
        correctAnswer,
        explanation,
        tags: [topic.toLowerCase().replace(' ', '-'), 'mock']
      });
    }
  }
  return questions;
}

const questions = generateQuestions(154); // 14 per subject * 11 = 154

const data = {
  questions
};

const outPath = path.join(__dirname, 'questions_bank.json');
fs.writeFileSync(outPath, JSON.stringify(data, null, 2));

console.log(`Generated ${questions.length} questions and saved to ${outPath}`);
