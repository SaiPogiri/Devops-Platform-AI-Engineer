import { useState } from 'react';
import { ArrowRight, Bookmark, Eye, EyeOff } from 'lucide-react';
import { SIMULATOR_QUESTIONS } from '../../data/interviewQuestions';
import type { ContentManifest, PortalRoute, UserProgress } from '../types';

interface RevisionViewProps {
  manifest: ContentManifest;
  progress: UserProgress;
  onNavigate: (route: PortalRoute, param?: string) => void;
}

export function RevisionView({ manifest, progress, onNavigate }: RevisionViewProps) {
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const quickDocs = manifest.docs.filter(
    (d) =>
      d.docType === 'cheat-sheet' ||
      d.docType === 'glossary' ||
      progress.bookmarkedDocIds.includes(d.id)
  );

  const weakQuestions = SIMULATOR_QUESTIONS.filter((q) => {
    const s = progress.questionScores[q.id];
    if (!s) return false;
    const avg = (s.correctness + s.depth + s.troubleshooting + s.communication + s.seniority) / 5;
    return avg < 3.5;
  });

  const bookmarkedQuestions = SIMULATOR_QUESTIONS.filter((q) =>
    progress.bookmarkedQuestionIds.includes(q.id)
  );

  const flashcardPool =
    weakQuestions.length > 0
      ? weakQuestions
      : bookmarkedQuestions.length > 0
      ? bookmarkedQuestions
      : SIMULATOR_QUESTIONS.slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">Revision Center</p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Last-minute recall, cheat sheets &amp; weak spots
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Test yourself aloud before revealing each short answer.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {weakQuestions.length > 0
                ? `Weak questions to revisit (${weakQuestions.length})`
                : bookmarkedQuestions.length > 0
                ? `Bookmarked questions (${bookmarkedQuestions.length})`
                : 'Core rapid-fire questions'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              Full practice mode
            </button>
          </div>

          <div className="space-y-3">
            {flashcardPool.map((q) => {
              const open = revealedIds.includes(q.id);
              const s = progress.questionScores[q.id];
              const avg = s
                ? ((s.correctness + s.depth + s.troubleshooting + s.communication + s.seniority) / 5).toFixed(1)
                : null;
              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5"
                >
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span>{q.topic} · {q.level}</span>
                    {avg && <span className="font-mono text-amber-600 dark:text-amber-400">Score {avg}/5</span>}
                  </div>
                  <p className="mt-2 font-medium text-sm text-slate-900 dark:text-white leading-snug">
                    {q.question}
                  </p>
                  {open && (
                    <p className="mt-3 border-t border-slate-200 dark:border-slate-800 pt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {q.shortAnswer}
                    </p>
                  )}
                  <div className="mt-3 flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => toggleReveal(q.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      {open ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          Hide answer
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          Reveal short answer
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('practice', q.id)}
                      className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    >
                      Deep dive
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Cheat sheets, glossary &amp; saved notes
          </h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
            {quickDocs.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onNavigate('learn', doc.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                    {doc.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                    {progress.bookmarkedDocIds.includes(doc.id) && (
                      <Bookmark className="h-3 w-3 text-sky-500" aria-hidden="true" />
                    )}
                    {doc.docType} · {doc.estMinutes}m
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
