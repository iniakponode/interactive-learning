import { assessmentClient, assessmentError } from '../../../portal/assessment-client';
import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QuizQuestion } from '../../types/course';

interface QuizEngineProps {
  title: string;
  assessmentKind?: 'quiz' | 'midterm';
  subtitle?: string;
  questions: QuizQuestion[];
  bestScore?: number | null;
  onComplete: (scorePct: number) => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = (props) => {
  const unitId = props.questions[0]?.id;
  if (props.questions[0]?.correctIndex !== -1) return <QuizForm {...props} />;
  return <ControlledQuiz key={unitId} {...props} unitId={unitId} />;
};

function ControlledQuiz(props: QuizEngineProps & { unitId: string }) {
  const kind = props.assessmentKind ?? 'quiz';
  const { unitId } = props;
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setError('');
    Promise.resolve().then(() => assessmentClient().assessmentMaterial(kind, unitId))
      .then((data) => {
        if (active) setQuestions((data as { questions: QuizQuestion[] }).questions);
      })
      .catch((exception) => {
        if (active) setError(assessmentError(exception));
      });
    return () => { active = false; };
  }, [kind, unitId, attempt]);

  if (questions.length) return <QuizForm {...props} questions={questions} controlledId={unitId} />;
  return (
    <section className="rounded-xl border border-slate-300 p-5" aria-live="polite">
      <h3 className="font-bold">{props.title}</h3>
      <p>{error || 'Loading questions…'}</p>
      {error && <button type="button" className="underline" onClick={() => setAttempt(attempt + 1)}>Retry</button>}
    </section>
  );
}

const QuizForm: React.FC<QuizEngineProps & { controlledId?: string }> = ({
  title,
  assessmentKind = 'quiz',
  controlledId,
  subtitle,
  questions,
  bestScore,
  onComplete,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Awaited<ReturnType<ReturnType<typeof assessmentClient>['submitAssessment']>>>();
  const displayedQuestions = questions.map((question, index) => ({
    ...question,
    ...(result?.feedback[index] ?? {}),
  }));

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === questions.length;

  const correctCount = result?.correctCount ?? questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const scorePct = result?.scorePct ?? (questions.length ? Math.round((correctCount / questions.length) * 100) : 0);

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false); setResult(undefined); setError('');
  };

  const submit = async () => {
    if (busy || !allAnswered || submitted) return;
    setError('');
    if (!controlledId) {
      setSubmitted(true);
      onComplete(scorePct);
      return;
    }
    setBusy(true);
    try {
      const grade = await assessmentClient().submitAssessment(assessmentKind, controlledId, questions.map((q) => answers[q.id]));
      setResult(grade);
      setSubmitted(true);
      if (grade.saved) onComplete(grade.scorePct);
    } catch (exception) {
      setError(assessmentError(exception));
    } finally {
      setBusy(false);
    }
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
              {result?.preview ? 'Staff preview. No student score was recorded.' : scorePct >= 70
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
        {displayedQuestions.map((q, idx) => {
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
                      disabled={submitted || busy}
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

      {error && <p role="alert" className="my-3 font-medium">{error}</p>}
      {busy && <p role="status">Submitting answers…</p>}
      {!submitted && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Answered {answeredCount} of {questions.length} questions
          </p>
          <button
            type="button"
            disabled={!allAnswered || busy}
            onClick={submit}
            className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Submit Answers & Save Score
          </button>
        </div>
      )}
    </div>
  );
};
