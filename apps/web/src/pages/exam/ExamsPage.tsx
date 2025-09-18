import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';

const TYPES = ['All', 'PAST_PAPER', 'MOCK', 'TOPIC_QUIZ', 'DIAGNOSTIC'];
const TYPE_LABELS: Record<string, string> = {
  'All': 'All', 'PAST_PAPER': 'Past Papers', 'MOCK': 'Mock Exams',
  'TOPIC_QUIZ': 'Topic Quiz', 'DIAGNOSTIC': 'Diagnostic',
};

export default function ExamsPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [type, setType] = useState('All');
  const [stream, setStream] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params: any = {};
    if (type !== 'All') params.type = type;
    if (stream) params.stream = stream;
    api.get('/exams', { params }).then(r => setExams(r.data.data)).finally(() => setLoading(false));
  }, [type, stream]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Exams</h1>
          <p className="page-sub">Past papers, mock exams, and topic quizzes</p>
        </div>
        <Link to="/practice" className="btn btn-outline">🎯 Quick Practice</Link>
      </div>

      <div className="filter-bar">
        <div className="filter-group">
          {TYPES.map(t => (
            <button key={t} className={`filter-btn ${type === t ? 'active' : ''}`} onClick={() => setType(t)}>
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>
        <select className="filter-select" value={stream} onChange={e => setStream(e.target.value)}>
          <option value="">All streams</option>
          <option value="natural">Natural Science</option>
          <option value="social">Social Science</option>
        </select>
      </div>

      {loading ? (
        <div className="page-loading"><div className="spinner" /></div>
      ) : exams.length === 0 ? (
        <div className="empty-page">
          <div className="empty-icon">📝</div>
          <h2>No exams found</h2>
          <p>Try a different filter or check back later.</p>
        </div>
      ) : (
        <div className="exam-grid">
          {exams.map(exam => {
            const totalQ = exam.subjects?.reduce((a: number, s: any) => a + (s._count?.questions ?? 0), 0) ?? 0;
            return (
              <Link key={exam.id} to={`/exams/${exam.id}`} className="exam-card">
                <div className="exam-card-header">
                  <div className="exam-type-badge">{TYPE_LABELS[exam.type] ?? exam.type}</div>
                  {exam.isPremium && <div className="premium-tag">⭐ Premium</div>}
                </div>
                <div className="exam-card-body">
                  <h3>{exam.title}</h3>
                  {exam.description && <p className="exam-desc">{exam.description}</p>}
                </div>
                <div className="exam-card-footer">
                  <span>⏱ {exam.duration} min</span>
                  <span>❓ {totalQ} questions</span>
                  {exam.year && <span>📅 {exam.year}</span>}
                </div>
                <div className="exam-card-subjects">
                  {exam.subjects?.map((s: any) => (
                    <span key={s.id} className="subject-chip" style={{ background: s.subject?.color + '22', color: s.subject?.color }}>
                      {s.subject?.iconEmoji} {s.subject?.name}
                    </span>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}