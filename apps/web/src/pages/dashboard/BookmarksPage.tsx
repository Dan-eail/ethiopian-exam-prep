import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import QuestionCard from '../../components/exam/QuestionCard';

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/questions/bookmarks/mine').then(r => setBookmarks(r.data.data)).finally(() => setLoading(false));
  }, []);

  const removeBookmark = async (questionId: string) => {
    await api.delete(`/questions/${questionId}/bookmark`);
    setBookmarks(b => b.filter(bm => bm.questionId !== questionId));
  };

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>🔖 Bookmarks</h1>
        <p className="page-sub">{bookmarks.length} saved question{bookmarks.length !== 1 ? 's' : ''}</p>
      </div>
      {bookmarks.length === 0 ? (
        <div className="empty-page">
          <div className="empty-icon">🔖</div>
          <h2>No bookmarks yet</h2>
          <p>Bookmark questions during practice to review them here.</p>
        </div>
      ) : (
        <div className="bookmark-list">
          {bookmarks.map(bm => (
            <div key={bm.id} className="bookmark-item card">
              <div className="bookmark-actions">
                <button className="btn btn-outline btn-sm" onClick={() => removeBookmark(bm.questionId)}>Remove</button>
              </div>
              <QuestionCard
                question={{ ...bm.question, subjectName: bm.question.subject.name, subjectColor: bm.question.subject.color }}
                selectedOption={undefined}
                onAnswer={() => {}}
                sessionId=""
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}