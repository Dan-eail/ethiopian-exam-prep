import { useEffect, useState } from 'react';
import { api } from '../../lib/api';

export default function ProgressPage() {
  const [progress, setProgress] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/progress/me'), api.get('/progress/leaderboard')])
      .then(([p, l]) => { setProgress(p.data.data); setLeaderboard(l.data.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;

  const { subjectProgress = [], streak, recentSessions = [] } = progress ?? {};

  return (
    <div className="page">
      <div className="page-header"><h1>📊 My Progress</h1></div>

      <div className="stats-row">
        <div className="stat-card stat-green"><div className="stat-icon">🔥</div><div className="stat-value">{streak?.currentStreak ?? 0}</div><div className="stat-label">Current Streak</div></div>
        <div className="stat-card"><div className="stat-icon">📅</div><div className="stat-value">{streak?.totalDays ?? 0}</div><div className="stat-label">Total Study Days</div></div>
        <div className="stat-card"><div className="stat-icon">🏆</div><div className="stat-value">{streak?.longestStreak ?? 0}</div><div className="stat-label">Longest Streak</div></div>
        <div className="stat-card"><div className="stat-icon">✅</div><div className="stat-value">{recentSessions.length}</div><div className="stat-label">Exams Completed</div></div>
      </div>

      <div className="progress-grid">
        <div className="card">
          <div className="card-header"><h2>Subject Performance</h2></div>
          {subjectProgress.length === 0 ? (
            <div className="empty-state"><p>Take exams to see your subject performance!</p></div>
          ) : subjectProgress.map((sp: any) => (
            <div key={sp.id} className="subject-progress-row">
              <div className="subject-progress-header">
                <div className="subject-info">
                  <span style={{ fontSize: 22 }}>{sp.subject.iconEmoji}</span>
                  <div>
                    <div className="subject-name">{sp.subject.name}</div>
                    <div className="subject-stats">{sp.totalCorrect}/{sp.totalAttempted} correct</div>
                  </div>
                </div>
                <span className="subject-score-big" style={{ color: sp.averageScore >= 60 ? '#1D9E75' : '#EF4444' }}>
                  {sp.averageScore}%
                </span>
              </div>
              <div className="progress-bar" style={{ marginTop: 8 }}>
                <div className="progress-fill" style={{ width: `${sp.averageScore}%`, background: sp.subject.color }} />
              </div>
              {sp.weakTopics.length > 0 && (
                <div className="weak-topics">
                  <span className="weak-label">⚠️ Needs work:</span>
                  {sp.weakTopics.slice(0, 3).map((t: string) => <span key={t} className="topic-chip weak">{t}</span>)}
                </div>
              )}
              {sp.strongTopics.length > 0 && (
                <div className="strong-topics">
                  <span className="strong-label">✅ Strong:</span>
                  {sp.strongTopics.slice(0, 3).map((t: string) => <span key={t} className="topic-chip strong">{t}</span>)}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header"><h2>🏆 Leaderboard</h2></div>
          {leaderboard.map((u: any, i: number) => (
            <div key={u.id} className={`leaderboard-row ${i < 3 ? 'top-3' : ''}`}>
              <div className="lb-rank">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</div>
              <div className="lb-avatar">{u.name?.[0]?.toUpperCase()}</div>
              <div className="lb-info">
                <div className="lb-name">{u.name}</div>
                <div className="lb-school">{u.school ?? u.region ?? '—'}</div>
              </div>
              <div className="lb-score">{u.avgScore}%</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}