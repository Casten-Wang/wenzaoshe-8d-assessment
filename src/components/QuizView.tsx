import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight } from 'lucide-react';
import { DIMENSION_MAP, DIMENSIONS } from '../data/dimensions';
import { QUESTIONS } from '../data/questions';
import { AssessmentProfile } from '../types/assessment';
import { DimensionEmblem } from './DimensionEmblem';

interface QuizViewProps {
  profile: AssessmentProfile;
  onCancel: () => void;
  onComplete: (answers: Record<string, number>) => void;
  isPending: boolean;
  submitError: string;
}

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

export const QuizView: React.FC<QuizViewProps> = ({ profile, onCancel, onComplete, isPending, submitError }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const advanceTimer = useRef<number>();
  const questionHeading = useRef<HTMLHeadingElement>(null);

  const question = QUESTIONS[currentIndex];
  const dimMeta = DIMENSION_MAP[question.dimensionId];
  const selectedScore = answers[question.id];
  const isLast = currentIndex === QUESTIONS.length - 1;
  const answeredCount = QUESTIONS.filter((q) => typeof answers[q.id] === 'number').length;

  const cancelAdvance = () => {
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = undefined;
  };

  const goToQuestion = (index: number) => {
    cancelAdvance();
    setCurrentIndex(index);
  };

  const handleSelectOption = (score: number) => {
    setAnswers((previous) => ({ ...previous, [question.id]: score }));
    if (isLast || advanceTimer.current !== undefined) return;
    advanceTimer.current = window.setTimeout(() => goToQuestion(currentIndex + 1), 170);
  };

  useEffect(() => cancelAdvance, []);

  useEffect(() => {
    questionHeading.current?.focus();
  }, [currentIndex]);

  const handleShortcut = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (isPending || event.repeat || event.nativeEvent.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key >= '1' && event.key <= '4') {
      const option = question.options[Number(event.key) - 1];
      if (option) handleSelectOption(option.score);
    } else if (event.key === 'Backspace' && currentIndex > 0) {
      event.preventDefault();
      goToQuestion(currentIndex - 1);
    }
  };

  return (
    <div className="container">
      <div className="quiz-wrap" onKeyDown={handleShortcut}>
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

          <h2 className="question-title" ref={questionHeading} tabIndex={-1}>{question.prompt}</h2>

          <div className="option-list">
            {question.options.map((opt, idx) => {
              const isSelected = selectedScore === opt.score;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`option-card ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectOption(opt.score)}
                  disabled={isPending}
                >
                  <span className="option-key">{OPTION_KEYS[idx]}</span>
                  <span className="option-text">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {submitError && (
            <p role="alert" style={{ color: '#DC2626', fontWeight: 600 }}>{submitError}</p>
          )}

          <div className="quiz-footer">
            <button
              type="button"
              className="btn btn-sm"
              disabled={isPending}
              onClick={() => {
                if (currentIndex === 0) onCancel();
                else goToQuestion(currentIndex - 1);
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
                disabled={isPending || answeredCount < QUESTIONS.length}
                onClick={() => onComplete(answers)}
              >
                <CheckCircle2 size={17} />
                {isPending ? '正在保存档案…' : '完成评估，生成个人档案'}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-studio btn-sm"
                disabled={typeof selectedScore !== 'number'}
                onClick={() => goToQuestion(currentIndex + 1)}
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
