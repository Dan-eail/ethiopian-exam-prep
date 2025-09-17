import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import QuestionCard from '../../components/exam/QuestionCard';

export default function ExamPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [exam, setExam] = useState<any>(null);
  const [session, setSession] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [started, setStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [startTime] = useState(Date.now());

  useEffect(() => {
    api.get(`/exams/${id}`).then(r => {
      const examData = r.data.data;
      setExam(examData);
      const allQs: any[] = [];
      examData.subjects?.forEach((sub: any) => {
        sub.questions?.forEach((eq: any) => allQs.push({ ...eq.question, subjectName: sub.subject.name, subjectColor: sub.subject.color }));
      });
      setQuestions(allQs);
    }).catch(() => setError('Exam not found'));
  }, [id]);

  const startExam = async () => {
    const { data } = await api.post('/sessions', { examId: id });
    setSession(data.data);
    setStarted(true);
  };

  const handleAnswer = async (questionId: string, option: string | null) => {
    if (!session) return;
    setAnswers(a => ({ ...a, [questionId]: option }));
    await api.post(`/sessions/${session.id}/answer`, {
      questionId, selectedOption: option,
      timeSpentSec: Math.round((Date.now() - startTime) / 1000),
    });
  };

  const handleSubmit = async () => {
    if (!session) return;
    setSubmitting(true);
    await api.post(`/sessions/${session.id}/complete`, {
      timeSpentSec: Math.round((Date.now() - startTime) / 1000),
    });
    navigate(`/sessions/${session.id}/result`);
  };

  if (error) return <div className="page"><div className="alert alert-error">{error}</div></div>;
  if (!exam) return <div className="page-loading"><div className="spinner" /></div>;

  if (!started) {
    const totalQ = questions.length;
    return (
      <div className="page">
        <div className="exam-intro">
          <div className="exam-intro-icon">📝</div>
          <h1>{exam.title}</h1>
          {exam.description && <p className="exam-intro-desc">{exam.description}</p>}
          <div className="exam-intro-stats">
            <div className="intro-stat"><span className="intro-stat-val">{totalQ}</span><span>Questions</span></div>
            <div className="intro-stat"><span className="intro-stat-val">{exam.duration}</span><span>Minutes</span></div>
            <div className="intro-stat"><span className="intro-stat-val">{exam.subjects?.length}</span><span>Subjects</span></div>
          </div>
          <div className="exam-subjects-preview">
            {exam.subjects?.map((s: any) => (
              <div key={s.id} className="subject-chip" style={{ background: s.subject.color + '22', color: s.subject.color }}>
                {s.subject.iconEmoji} {s.subject.name} ({s.questions?.length ?? 0} Qs)
              </div>
            ))}
          </div>
          <button className="btn btn-primary btn-lg" onClick={startExam}>Start Exam →</button>
        </div>
      </div>
    );
  }

  const current = questions[currentIdx];
  const answered = Object.keys(answers).length;

  return (
    <div className="exam-session">
      {/* Top bar */}
      <div className="exam-topbar">
        <div className="exam-progress-info">
          <span>{exam.title}</span>
          <span className="q-counter">{currentIdx + 1} / {questions.length}</span>
        </div>
        <div className="exam-progress-bar">
          <div className="exam-progress-fill" style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }} />
        </div>
      </div>

      {/* Question */}
      <div className="exam-body">
        <div className="question-nav-sidebar">
          {questions.map((q, i) => (
            <button
              key={q.id}
              className={`q-nav-btn ${i === currentIdx ? 'current' : ''} ${answers[q.id] !== undefined ? 'answered' : ''}`}
              onClick={() => setCurrentIdx(i)}
            >{i + 1}</button>
          ))}
        </div>
        <div className="question-area">
          {current && (
            <QuestionCard
              question={current}
              selectedOption={answers[current.id]}
              onAnswer={(opt) => handleAnswer(current.id, opt)}
              sessionId={session.id}
            />
          )}
          <div className="exam-nav-btns">
            <button className="btn btn-outline" onClick={() => setCurrentIdx(i => Math.max(0, i - 1))} disabled={currentIdx === 0}>← Previous</button>
            {currentIdx < questions.length - 1 ? (
              <button className="btn btn-primary" onClick={() => setCurrentIdx(i => i + 1)}>Next →</button>
            ) : (
              <button className="btn btn-success" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Submitting...' : `Submit Exam (${answered}/${questions.length} answered)`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}