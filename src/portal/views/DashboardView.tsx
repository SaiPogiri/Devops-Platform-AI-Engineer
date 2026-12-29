import { ArrowRight, Bookmark, CheckCircle2, Clock, Flame, PlayCircle } from 'lucide-react';
import { SIMULATOR_QUESTIONS } from '../../data/interviewQuestions';
import { computeStreak, getTodayKey } from '../storage';
import type { ContentManifest, PortalRoute, UserProgress } from '../types';

interface DashboardViewProps {
  manifest: ContentManifest;
  progress: UserProgress;
  onNavigate: (route: PortalRoute, param?: string) => void;
}

export function DashboardView({ manifest, progress, onNavigate }: DashboardViewProps) {
  const completedCount = manifest.docs.filter((d) =>
    progress.completedDocIds.includes(d.id)
  ).length;
  const inProgressCount = manifest.docs.filter(
    (d) =>
      progress.inProgressDocIds.includes(d.id) && !progress.completedDocIds.includes(d.id)
  ).length;
  const pendingCount = Math.max(0, manifest.totalDocs - completedCount - inProgressCount);
  const overallPct =
    manifest.totalDocs > 0 ? Math.round((completedCount / manifest.totalDocs) * 100) : 0;

  const streak = computeStreak(progress.studyDates);
  const activeToday = progress.studyDates.includes(getTodayKey());

  const continueDoc =
    manifest.docs.find((d) => d.id === progress.lastActiveDocId) ??
    manifest.docs.find((d) => !progress.completedDocIds.includes(d.id)) ??
    manifest.docs[0];

  const recentDocs = progress.recentDocIds
    .map((id) => manifest.docs.find((d) => d.id === id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d))
    .slice(0, 4);

  const bookmarkedQuestions = progress.bookmarkedQuestionIds
    .map((id) => SIMULATOR_QUESTIONS.find((q) => q.id === id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q))
    .slice(0, 4);

  const recommendedDocs = manifest.docs
    .filter(
      (d) =>
        !progress.completedDocIds.includes(d.id) &&
        d.id !== continueDoc?.id &&
        ['17-wipro-project-deep-dive', '04-kubernetes-and-containers', '16-production-troubleshooting', '00-start-here'].includes(
          d.moduleId
        )
    )
    .slice(0, 4);

  const scoredEntries = Object.entries(progress.questionScores);
  const avgReadiness =
    scoredEntries.length > 0
      ? scoredEntries.reduce((sum, [, s]) => {
          return sum + (s.correctness + s.depth + s.troubleshooting + s.communication + s.seniority) / 5;
        }, 0) / scoredEntries.length
      : null;

  const weakCount = scoredEntries.filter(([, s]) => {
    const avg = (s.correctness + s.depth + s.troubleshooting + s.communication + s.seniority) / 5;
    return avg < 3.5;
  }).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Personal Engineering Learning Platform
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Welcome back, Sai
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            All metrics reflect your real local browser activity across {manifest.totalDocs} live
            repository docs and {SIMULATOR_QUESTIONS.length} interview scenarios.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {continueDoc && (
            <button
              type="button"
              onClick={() => onNavigate('learn', continueDoc.id)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-sky-500"
            >
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              Continue Learning
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-medium text-slate-900 dark:text-white whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Practice Questions
          </button>
        </div>
      </div>

      {/* Real Progress Strip */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <div className="min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Overall progress</p>
          <p className="mt-2 font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">
            {overallPct}%
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-sky-500 transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {completedCount} of {manifest.totalDocs} live docs
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Study status</p>
          <p className="mt-2 font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">
            {completedCount} / {inProgressCount} / {pendingCount}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Completed · In progress · Pending
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Daily goal &amp; streak</span>
            <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">
            {streak} {streak === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Goal: {progress.dailyGoalMinutes} min/day · {activeToday ? 'Active today' : 'No session yet today'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Interview readiness</p>
          <p className="mt-2 font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">
            {avgReadiness !== null ? `${avgReadiness.toFixed(1)}/5` : 'Not rated'}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {scoredEntries.length} self-evaluated · {weakCount} weak to revise
          </p>
        </div>
      </div>

      {/* Continue Learning + Revision Split */}
      <div className="grid min-w-0 gap-5 sm:gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-7">
          {continueDoc && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-sky-500/10 via-white to-white dark:from-sky-500/10 dark:via-slate-900 dark:to-slate-900 p-6">
              <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
                Continue learning
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold text-slate-900 dark:text-white">
                {continueDoc.title}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {continueDoc.moduleName} · {continueDoc.difficulty} · {continueDoc.estMinutes} min read
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                {continueDoc.summary}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('learn', continueDoc.id)}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline underline-offset-4"
              >
                Open study note
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Recommended next topics
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('learn')}
                className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
              >
                Browse all modules
              </button>
            </div>

            {recommendedDocs.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                You completed the priority starter topics! Explore additional modules or run a mock interview.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                {recommendedDocs.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => onNavigate('learn', doc.id)}
                    className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:text-sky-600 dark:hover:text-sky-400"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                        {doc.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {doc.moduleName} · {doc.difficulty}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {doc.estMinutes}m
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Recently opened notes
            </h2>
            {recentDocs.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Notes you open will appear here automatically for quick resume.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
                {recentDocs.map((doc) => {
                  const done = progress.completedDocIds.includes(doc.id);
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => onNavigate('learn', doc.id)}
                      className="flex w-full items-center justify-between gap-3 py-3 text-left"
                    >
                      <span className="truncate text-sm font-medium text-slate-800 dark:text-slate-200 hover:text-sky-500">
                        {doc.title}
                      </span>
                      {done && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Bookmarked questions
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('revision')}
                className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
              >
                Revision center
              </button>
            </div>
            {bookmarkedQuestions.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Save tricky questions inside Interview Practice to review them here.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
                {bookmarkedQuestions.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onNavigate('practice', q.id)}
                    className="flex w-full items-start gap-2.5 py-3 text-left"
                  >
                    <Bookmark className="mt-0.5 h-3.5 w-3.5 text-sky-500 shrink-0" aria-hidden="true" />
                    <span className="line-clamp-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300 hover:text-sky-500">
                      {q.question}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Repository coverage: <span className="font-mono tabular-nums">{manifest.availableModules}/{manifest.totalModules}</span> module categories populated with real Markdown guides. Planned modules are clearly labeled inside Learn — no placeholder content is counted as complete.
      </p>
    </div>
  );
}
