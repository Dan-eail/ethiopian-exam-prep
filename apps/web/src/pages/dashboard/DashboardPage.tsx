import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';

export default function DashboardPage() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<any>(null);
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/progress/me'),
      api.get('/exams'),
    ]).then(([p, e]) => {
      setProgress(p.data.data);
      setExams(e.data.data.slice(0, 3));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;

  const streak = progress?.streak;
  const subjectProgress = progress?.subjectProgress ?? [];
  const recentSessions = progress?.recentSessions ?? [];

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-sub">Ready to study? Keep your streak going!</p>
        </div>
        {!user?.isPremium && (
          <div className="upgrade-banner">
            <span>🚀 Upgrade to Premium</span>
            <span className="upgrade-sub">Unlimited AI hints & all exams</span>
          </div>
        )}
      </div>

      {/* Streak + Stats row */}
      <div className="stats-row">
        <div className="stat-card stat-green">
          <div className="stat-icon">🔥</div>
          <div className="stat-value">{streak?.currentStreak ?? 0}</div>
          <div className="stat-label">Day Streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-value">{recentSessions.length}</div>
          <div className="stat-label">Exams Taken</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-value">{subjectProgress.length}</div>
          <div className="stat-label">Subjects Practiced</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-value">{streak?.longestStreak ?? 0}</div>
          <div className="stat-label">Best Streak</div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Subject Performance */}
        <div className="card">
          <div className="card-header">
            <h2>Subject Performance</h2>
            <Link to="/progress" className="card-link">View all →</Link>
          </div>
          {subjectProgress.length === 0 ? (
            <div className="empty-state">
              <p>No data yet. Take an exam to see your performance!</p>
              <Link to="/exams" className="btn btn-primary">Browse Exams</Link>
            </div>
          ) : (
            <div className="subject-list">
              {subjectProgress.map((sp: any) => (
                <div key={sp.id} className="subject-row">
                  <div className="subject-info">
                    <span style={{ fontSize: 20 }}>{sp.subject.iconEmoji}</span>
                    <div>
                      <div className="subject-name">{sp.subject.name}</div>
                      <div className="subject-stats">{sp.totalAttempted} questions</div>
                    </div>
                  </div>
                  <div className="subject-score-wrap">
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${sp.averageScore}%`, background: sp.subject.color }} />
                    </div>
                    <span className="subject-score">{sp.averageScore}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Available Exams */}
        <div className="card">
          <div className="card-header">
            <h2>Available Exams</h2>
            <Link to="/exams" className="card-link">See all →</Link>
          </div>
          <div className="exam-list">
            {exams.map((exam: any) => (
              <Link key={exam.id} to={`/exams/${exam.id}`} className="exam-item">
                <div className="exam-icon">{exam.type === 'PAST_PAPER' ? '📄' : exam.type === 'MOCK' ? '📝' : '🎯'}</div>
                <div className="exam-info">
                  <div className="exam-title">{exam.title}</div>
                  <div className="exam-meta">
                    {exam.duration} min · {exam.subjects?.reduce((a: number, s: any) => a + (s._count?.questions ?? 0), 0)} questions
                    {exam.isPremium && <span className="premium-tag">⭐ Premium</span>}
                  </div>
                </div>
                <div className="exam-arrow">→</div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="card-header"><h2>Recent Activity</h2></div>
          {recentSessions.length === 0 ? (
            <div className="empty-state"><p>No exams taken yet. Start one now!</p></div>
          ) : (
            <div className="activity-list">
              {recentSessions.slice(0, 5).map((s: any) => (
                <div key={s.id} className="activity-row">
                  <div className="activity-icon">📝</div>
                  <div className="activity-info">
                    <div className="activity-title">{s.exam.title}</div>
                    <div className="activity-date">{new Date(s.completedAt).toLocaleDateString()}</div>
                  </div>
                  <div className={`activity-score ${s.score >= 60 ? 'score-good' : 'score-bad'}`}>
                    {Math.round(s.score)}%
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Achievements */}
        <div className="card">
          <div className="card-header"><h2>Achievements</h2></div>
          {progress?.achievements?.length === 0 ? (
            <div className="empty-state"><p>Complete exams to earn achievements! 🏆</p></div>
          ) : (
            <div className="achievement-grid">
              {(progress?.achievements ?? []).map((ua: any) => (
                <div key={ua.id} className="achievement-badge" title={ua.achievement.description}>
                  <div className="achievement-icon">{ua.achievement.iconEmoji}</div>
                  <div className="achievement-name">{ua.achievement.title}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}