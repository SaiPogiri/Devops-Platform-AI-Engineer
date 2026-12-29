import { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, XCircle } from 'lucide-react';
import { QUIZ_BANK } from '../../data/universityCatalog';
import type { LearningLevel, PortalRoute, QuizScore } from '../types';

interface QuizPanelProps {
  quizScores: Record<string, QuizScore>;
  onAnswer: (quizId: string, selectedIndex: number, correct: boolean) => void;
  onNavigate: (route: PortalRoute, param?: string) => void;
}

export function QuizPanel({ quizScores, onAnswer, onNavigate }: QuizPanelProps) {
  const [levelFilter, setLevelFilter] = useState<'ALL' | LearningLevel>('ALL');
  const [pendingSelection, setPendingSelection] = useState<Record<string, number>>({});

  const filtered = useMemo(() => {
    return QUIZ_BANK.filter((q) => (levelFilter === 'ALL' ? true : q.level === levelFilter));
  }, [levelFilter]);

  const correctCount = Object.values(quizScores).filter((s) => s.correct).length;

  return (
    <section className="min-w-0 space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">Knowledge Checks (Attempt Before Reveal)</p>
          <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white">
            Interactive Quizzes — {correctCount}/{QUIZ_BANK.length} correct
          </h2>
        </div>

        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value as 'ALL' | LearningLevel)}
          aria-label="Filter quizzes by level"
          className="min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
        >
          <option value="ALL">All Levels</option>
          <option value="L0">Level 0 — IT Fundamentals</option>
          <option value="L1">Level 1 — Foundations</option>
          <option value="L2">Level 2 — DevOps</option>
          <option value="L3">Level 3 — Professional</option>
          <option value="L4">Level 4 — Advanced</option>
          <option value="L5">Level 5 — Senior / Lead</option>
          <option value="L6">Level 6 — Specialist / Architect</option>
        </select>
      </div>

      <div className="space-y-4">
        {filtered.map((q) => {
          const saved = quizScores[q.id];
          const chosen = pendingSelection[q.id] ?? saved?.selectedIndex;
          const submitted = Boolean(saved);

          return (
            <div
              key={q.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono">{q.level} · {q.category} · {q.topic}</span>
                <button
                  type="button"
                  onClick={() => onNavigate('courses', q.linkedDocId)}
                  className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Study lesson
                </button>
              </div>

              <p className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">{q.question}</p>

              <div className="grid gap-2">
                {q.options.map((opt, idx) => {
                  const isSelected = chosen === idx;
                  const isCorrect = idx === q.correctIndex;
                  let style =
                    'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-500/50';
                  if (submitted && isCorrect) {
                    style = 'border-emerald-600 bg-emerald-600/15 text-emerald-800 dark:text-emerald-200';
                  } else if (submitted && isSelected && !isCorrect) {
                    style = 'border-red-500 bg-red-500/15 text-red-800 dark:text-red-200';
                  } else if (!submitted && isSelected) {
                    style = 'border-sky-500 bg-sky-500/15 text-sky-800 dark:text-sky-200';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setPendingSelection((prev) => ({ ...prev, [q.id]: idx }))}
                      className={`min-h-[42px] w-full rounded-lg border px-3.5 py-2 text-left text-xs sm:text-sm transition-colors ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={chosen === undefined}
                  onClick={() => {
                    if (chosen === undefined) return;
                    onAnswer(q.id, chosen, chosen === q.correctIndex);
                  }}
                  className="min-h-[38px] rounded-lg bg-sky-600 px-4 py-1.5 text-xs font-medium text-white disabled:opacity-40 hover:bg-sky-500"
                >
                  {submitted ? 'Re-check Answer' : 'Submit Answer'}
                </button>

                {submitted && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      saved.correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {saved.correct ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        Review explanation
                      </>
                    )}
                  </span>
                )}
              </div>

              {submitted && (
                <p className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white">Explanation:</strong> {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
