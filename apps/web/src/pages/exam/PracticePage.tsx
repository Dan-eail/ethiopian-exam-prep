import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import QuestionCard from '../../components/exam/QuestionCard';

export default function PracticePage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [selectedDiff, setSelectedDiff] = useState('');
  const [topics, setTopics] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [sessionId, setSessionId] = useState('');
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => { api.get('/subjects').then(r => setSubjects(r.data.data)); }, []);

  useEffect(() => {
    if (!selectedSubject) return;
    api.get(`/subjects/${selectedSubject}/topics`).then(r => setTopics(r.data.data));
    setSelectedTopic('');
  }, [selectedSubject]);

  const startPractice = async () => {
    setLoading(true);
    const params: any = { limit: 10 };
    if (selectedSubject) params.subjectId = selectedSubject;
    if (selectedTopic) params.topic = selectedTopic;
    if (selectedDiff) params.difficulty = selectedDiff;
    const [qRes, sessRes] = await Promise.all([
      api.get('/questions', { params }),
      selectedSubject ? api.post('/sessions', { examId: '' }).catch(() => ({ data: { data: { id: 'practice' } } })) : Promise.resolve({ data: { data: { id: 'practice' } } }),
    ]);
    setQuestions(qRes.data.data);
    setSessionId(sessRes.data.data?.id ?? 'practice');
    setCurrentIdx(0);
    setAnswers({});
    setStarted(true);
    setLoading(false);
  };

  const handleAnswer = async (questionId: string, opt: string | null) => {
    setAnswers(a => ({ ...a, [questionId]: opt }));
    if (sessionId && sessionId !== 'practice') {
      await api.post(`/sessions/${sessionId}/answer`, { questionId, selectedOption: opt }).catch(() => {});
    }
  };

  if (!started) {
    return (
      <div className="page">
        <div className="page-header">
          <div>
            <h1>🎯 Practice Mode</h1>
            <p className="page-sub">Drill specific subjects, topics, and difficulty levels</p>
          </div>
        </div>
        <div className="practice-setup card">
          <h2>Configure Your Practice Session</h2>
          <div className="form-row">
            <div className="form-group">
              <label>Subject</label>
              <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                <option value="">All subjects</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.iconEmoji} {s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Topic</label>
              <select value={selectedTopic} onChange={e => setSelectedTopic(e.target.value)} disabled={!selectedSubject}>
                <option value="">All topics</option>
                {topics.map(t => <option key={t.topic} value={t.topic}>{t.topic} ({t.count})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Difficulty</label>
              <select value={selectedDiff} onChange={e => setSelectedDiff(e.target.value)}>
                <option value="">All levels</option>
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>
          </div>
          <button className="btn btn-primary btn-lg" onClick={startPractice} disabled={loading}>
            {loading ? 'Loading questions...' : 'Start Practice →'}
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="page">
        <div className="empty-page">
          <div className="empty-icon">🔍</div>
          <h2>No questions found</h2>
          <p>Try different filters.</p>
          <button className="btn btn-primary" onClick={() => setStarted(false)}>← Back to setup</button>
        </div>
      </div>
    );
  }

  const current = questions[currentIdx];

  return (
    <div className="page">
      <div className="practice-topbar">
        <button className="btn btn-outline btn-sm" onClick={() => setStarted(false)}>← Exit</button>
        <div className="practice-counter">{currentIdx + 1} / {questions.length}</div>
        <div className="practice-progress-bar">
          <div className="practice-progress-fill" style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }} />
        </div>
      </div>
      <div className="practice-body">
        <QuestionCard
          question={current}
          selectedOption={answers[current.id]}
          onAnswer={(opt) => handleAnswer(current.id, opt)}
          sessionId={sessionId}
        />
        <div className="exam-nav-btns">
          <button className="btn btn-outline" onClick={() => setCurrentIdx(i => Math.max(0, i - 1))} disabled={currentIdx === 0}>← Prev</button>
          <button className="btn btn-primary" onClick={() => setCurrentIdx(i => Math.min(questions.length - 1, i + 1))} disabled={currentIdx === questions.length - 1}>Next →</button>
        </div>
      </div>
    </div>
  );
}