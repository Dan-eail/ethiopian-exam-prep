import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../lib/api';
import QuestionCard from '../../components/exam/QuestionCard';

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/sessions/${id}/result`).then(r => setSession(r.data.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;
  if (!session) return <div className="page"><div className="alert alert-error">Session not found</div></div>;

  const correct = session.answers.filter((a: any) => a.isCorrect).length;
  const total = session.totalQuestions;
  const score = Math.round(session.score);
  const grade = score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 60 ? 'C' : score >= 50 ? 'D' : 'F';
  const gradeColor = score >= 70 ? '#1D9E75' : score >= 50 ? '#F59E0B' : '#EF4444';

  // Group answers by subject
  const bySubject: Record<string, { name: string; correct: number; total: number }> = {};
  session.answers.forEach((a: any) => {
    const sName = a.question.subject.name;
    if (!bySubject[sName]) bySubject[sName] = { name: sName, correct: 0, total: 0 };
    bySubject[sName].total++;
    if (a.isCorrect) bySubject[sName].correct++;
  });

  return (
    <div className="page">
      <div className="result-header">
        <h1>Exam Complete! 🎉</h1>
        <p>{session.exam.title}</p>
      </div>

      {/* Score card */}
      <div className="score-card">
        <div className="score-circle" style={{ borderColor: gradeColor }}>
          <div className="score-pct" style={{ color: gradeColor }}>{score}%</div>
          <div className="score-grade" style={{ color: gradeColor }}>Grade {grade}</div>
        </div>
        <div className="score-details">
          <div className="score-stat"><span className="score-stat-val">{correct}</span><span>Correct</span></div>
          <div className="score-stat"><span className="score-stat-val">{total - correct}</span><span>Wrong</span></div>
          <div className="score-stat"><span className="score-stat-val">{total}</span><span>Total</span></div>
          {session.timeSpentSec && (
            <div className="score-stat">
              <span className="score-stat-val">{Math.floor(session.timeSpentSec / 60)}m</span><span>Time</span>
            </div>
          )}
        </div>
      </div>

      {/* Per-subject breakdown */}
      <div className="card">
        <div className="card-header"><h2>Subject Breakdown</h2></div>
        {Object.values(bySubject).map(s => (
          <div key={s.name} className="subject-row">
            <div className="subject-name">{s.name}</div>
            <div className="subject-score-wrap">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(s.correct / s.total) * 100}%` }} />
              </div>
              <span className="subject-score">{s.correct}/{s.total}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Answer review */}
      <div className="card">
        <div className="card-header"><h2>Answer Review</h2></div>
        <div className="answer-review-list">
          {session.answers.map((a: any, i: number) => (
            <div key={a.id} className={`review-item ${a.isCorrect ? 'correct' : 'wrong'}`}>
              <div className="review-num">{i + 1}</div>
              <div className="review-content">
                <QuestionCard
                  question={a.question}
                  selectedOption={a.selectedOption}
                  onAnswer={() => {}}
                  sessionId={session.id}
                  showResult={true}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="result-actions">
        <Link to="/exams" className="btn btn-outline">← Back to Exams</Link>
        <Link to="/practice" className="btn btn-primary">Practice Weak Topics 🎯</Link>
      </div>
    </div>
  );
}