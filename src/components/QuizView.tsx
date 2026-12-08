import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight } from 'lucide-react';
import { DIMENSION_MAP, DIMENSIONS } from '../data/dimensions';
import { QUESTIONS } from '../data/questions';
import { AssessmentProfile } from '../types/assessment';
import { DimensionEmblem } from './DimensionEmblem';

interface QuizViewProps {
  profile: AssessmentProfile;
  onCancel: () => void;
  onComplete: (answers: Record<string, number>) => void;
}

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

export const QuizView: React.FC<QuizViewProps> = ({ profile, onCancel, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const question = QUESTIONS[currentIndex];
  const dimMeta = DIMENSION_MAP[question.dimensionId];
  const selectedScore = answers[question.id];
  const isLast = currentIndex === QUESTIONS.length - 1;
  const answeredCount = QUESTIONS.filter((q) => typeof answers[q.id] === 'number').length;

  const handleSelectOption = (score: number) => {
    const nextAnswers: Record<string, number> = {
      ...answers,
      [question.id]: score,
    };
    setAnswers(nextAnswers);

    if (!isLast) {
      window.setTimeout(() => {
        setCurrentIndex((prev) => Math.min(QUESTIONS.length - 1, prev + 1));
      }, 170);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        const opt = question.options[idx];
        if (opt) handleSelectOption(opt.score);
      } else if (e.key === 'Backspace' && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, question, answers]);

  return (
    <div className="container">
      <div className="quiz-wrap">
        <div className="quiz-progress-panel">
          <div className="quiz-progress-meta">
            <span>
              {profile.studentName} · {question.chapter}
            </span>
            <span style={{ fontFamily: 'var(--font-num)', color: 'var(--cobalt)' }}>
              第 {currentIndex + 1} / {QUESTIONS.length} 题（已答 {answeredCount}）
            </span>
          </div>

          <div className="quiz-segments" aria-label="八维答题进度">
            {DIMENSIONS.map((dim) => {
              const dimQuestions = QUESTIONS.filter((q) => q.dimensionId === dim.id);
              const dimDone = dimQuestions.filter((q) => typeof answers[q.id] === 'number').length;
              const pct = Math.round((dimDone / dimQuestions.length) * 100);
              return (
                <div
                  key={dim.id}
                  className="quiz-segment"
                  title={`${dim.name}：${dimDone}/${dimQuestions.length}`}
                >
                  <div
                    className="quiz-segment-fill"
                    style={{ width: `${pct}%`, background: dim.color }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="question-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <DimensionEmblem id={dimMeta.id} size={38} />
            <div className="dim-badge" style={{ background: dimMeta.color }}>
              <span>考察维度：{dimMeta.name}</span>
            </div>
            <span className="standard-pill">{question.standardTag}</span>
          </div>

          <div className="question-scene">{question.scene}</div>

          <h2 className="question-title">{question.prompt}</h2>

          <div className="option-list">
            {question.options.map((opt, idx) => {
              const isSelected = selectedScore === opt.score;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`option-card ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => handleSelectOption(opt.score)}
                >
                  <span className="option-key">{OPTION_KEYS[idx]}</span>
                  <span className="option-text">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="quiz-footer">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                if (currentIndex === 0) onCancel();
                else setCurrentIndex((prev) => prev - 1);
              }}
            >
              <ArrowLeft size={15} />
              {currentIndex === 0 ? '修改信息' : '上一题'}
            </button>

            <span className="keyboard-hint">支持按键盘 1–4 快捷作答</span>

            {isLast ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={answeredCount < QUESTIONS.length}
                onClick={() => onComplete(answers)}
              >
                <CheckCircle2 size={17} />
                完成评估，生成个人档案
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-studio btn-sm"
                disabled={typeof selectedScore !== 'number'}
                onClick={() => setCurrentIndex((prev) => prev + 1)}
              >
                下一题
                <ChevronRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
