import { useState } from 'react';
import { api } from '../../lib/api';

interface Props {
  question: any;
  selectedOption: string | null | undefined;
  onAnswer: (opt: string | null) => void;
  sessionId: string;
  showResult?: boolean;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export default function QuestionCard({ question, selectedOption, onAnswer, sessionId, showResult }: Props) {
  const [hint, setHint] = useState('');
  const [hintLoading, setHintLoading] = useState(false);
  const [hintType, setHintType] = useState<string>('');
  const [hintError, setHintError] = useState('');
  const [showHintPanel, setShowHintPanel] = useState(false);

  const getHint = async (type: string) => {
    setHintLoading(true); setHintType(type); setHintError('');
    try {
      const { data } = await api.post('/hints', { questionId: question.id, hintType: type });
      setHint(data.data.response);
      setShowHintPanel(true);
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Failed to get hint';
      const upgrade = err.response?.data?.upgrade;
      setHintError(upgrade ? '⭐ Daily limit reached. Upgrade to Premium for unlimited AI hints!' : msg);
    } finally { setHintLoading(false); }
  };

  const opts = question.options as Record<string, string>;

  return (
    <div className="question-card">
      {/* Subject tag */}
      <div className="q-meta">
        <span className="q-subject-tag" style={{ background: question.subjectColor + '22', color: question.subjectColor }}>
          {question.subjectName}
        </span>
        <span className="q-topic">{question.topic}{question.subtopic ? ` · ${question.subtopic}` : ''}</span>
        <span className={`q-diff diff-${question.difficulty.toLowerCase()}`}>{question.difficulty}</span>
        {question.yearGc && <span className="q-year">📅 {question.yearGc}</span>}
      </div>

      {/* Question text */}
      <div className="q-text">{question.questionText}</div>

      {/* Options */}
      <div className="q-options">
        {OPTION_LABELS.map(label => {
          const isSelected = selectedOption === label;
          const isCorrect = showResult && label === question.correctAnswer;
          const isWrong = showResult && isSelected && label !== question.correctAnswer;
          return (
            <button
              key={label}
              className={`option-btn ${isSelected ? 'selected' : ''} ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`}
              onClick={() => !showResult && onAnswer(label)}
              disabled={showResult}
            >
              <span className="option-label">{label}</span>
              <span className="option-text">{opts[label]}</span>
              {isCorrect && <span className="option-badge">✓</span>}
              {isWrong && <span className="option-badge">✗</span>}
            </button>
          );
        })}
      </div>

      {/* Show explanation in result mode */}
      {showResult && question.explanation && (
        <div className="explanation-box">
          <div className="explanation-title">💡 Explanation</div>
          <div className="explanation-text">{question.explanation}</div>
        </div>
      )}

      {/* AI Hints */}
      {!showResult && (
        <div className="hints-section">
          <div className="hints-header">
            <span>🤖 AI Hints</span>
            {hintLoading && <span className="hint-loading">Thinking...</span>}
          </div>
          {hintError && <div className="alert alert-warning">{hintError}</div>}
          <div className="hint-btns">
            <button className="hint-btn" onClick={() => getHint('STEP_HINT')} disabled={hintLoading}>💡 Step hint</button>
            <button className="hint-btn" onClick={() => getHint('FULL_EXPLANATION')} disabled={hintLoading}>📖 Full explanation</button>
            <button className="hint-btn" onClick={() => getHint('SIMILAR_EXAMPLE')} disabled={hintLoading}>🔄 Similar example</button>
            <button className="hint-btn" onClick={() => getHint('CONCEPT_REVIEW')} disabled={hintLoading}>📚 Concept review</button>
          </div>
          {showHintPanel && hint && (
            <div className="hint-response">
              <div className="hint-type-label">{hintType.replace('_', ' ')}</div>
              <div className="hint-text" style={{ whiteSpace: 'pre-wrap' }}>{hint}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}