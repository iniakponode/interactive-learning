import React, { useState } from 'react';
import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QuizQuestion } from '../../types/course';

interface QuizEngineProps {
  title: string;
  subtitle?: string;
  questions: QuizQuestion[];
  bestScore?: number | null;
  onComplete: (scorePct: number) => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({
  title,
  subtitle,
  questions,
  bestScore,
  onComplete,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === questions.length;

  const correctCount = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const scorePct = questions.length
    ? Math.round((correctCount / questions.length) * 100)
    : 0;

  const handleSubmit = () => {
    setSubmitted(true);
    onComplete(scorePct);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {title}
          </h3>
          {subtitle && (
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        {bestScore !== undefined && bestScore !== null && bestScore > 0 && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 text-xs font-semibold">
            <Award className="w-4 h-4" />
            Best Score: {bestScore}%
          </div>
        )}
      </div>

      {submitted && (
        <div
          className={`mb-6 p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
            scorePct >= 70
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200'
              : 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200'
          }`}
        >
          <div>
            <p className="font-bold text-base">
              You scored {correctCount} / {questions.length} ({scorePct}%)
            </p>
            <p className="text-sm opacity-90">
              {scorePct >= 70
                ? 'Great work! Your score has been saved to your Course Gradebook.'
                : 'Review the plain-English explanations below and try again to reach 70% or higher.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Retake Quiz
          </button>
        </div>
      )}

      <div className="space-y-6">
        {questions.map((q, idx) => {
          const selected = answers[q.id];
          const isCorrect = selected === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-950/40"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <p className="font-semibold text-sm sm:text-base text-slate-900 dark:text-slate-100">
                  <span className="text-indigo-600 dark:text-indigo-400 mr-1.5">
                    Q{idx + 1}.
                  </span>
                  {q.question}
                </p>
                {q.weekRef && (
                  <span className="shrink-0 text-[11px] font-mono px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Week {q.weekRef}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isPicked = selected === optIdx;
                  const isRightOpt = q.correctIndex === optIdx;

                  let style =
                    'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 dark:hover:border-indigo-500';
                  if (submitted) {
                    if (isRightOpt) {
                      style =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                    } else if (isPicked && !isRightOpt) {
                      style =
                        'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                    }
                  } else if (isPicked) {
                    style =
                      'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 ring-1 ring-indigo-600';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition-all flex items-center justify-between gap-2 ${style} ${
                        submitted ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span>{opt}</span>
                      {submitted && isRightOpt && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      {submitted && isPicked && !isRightOpt && (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-3 text-xs sm:text-sm p-3 rounded-lg ${
                    isCorrect
                      ? 'bg-emerald-100/70 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                      : 'bg-slate-200/70 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span className="font-semibold">Why: </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Answered {answeredCount} of {questions.length} questions
          </p>
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Submit Answers & Save Score
          </button>
        </div>
      )}
    </div>
  );
};
