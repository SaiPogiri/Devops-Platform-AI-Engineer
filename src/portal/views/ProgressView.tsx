import { SIMULATOR_QUESTIONS } from '../../data/interviewQuestions';
import { QUIZ_BANK } from '../../data/universityCatalog';
import { computeStreak } from '../storage';
import type { ContentManifest, UserProgress } from '../types';

interface ProgressViewProps {
  manifest: ContentManifest;
  progress: UserProgress;
}

export function ProgressView({ manifest, progress }: ProgressViewProps) {
  const activeModules = manifest.modules.filter((m) => m.status === 'available');
  const labs = manifest.docs.filter((d) => d.docType === 'lab');
  const labsDone = labs.filter((l) => progress.labStatuses[l.id] === 'completed').length;
  const learningDocs = manifest.docs.filter((d) => d.docType !== 'governance');
  const completedValid = learningDocs.filter((d) => progress.completedDocIds.includes(d.id)).length;
  const qSum = manifest.learningQualitySummary ?? manifest.qualitySummary;
  const validRatedCount = SIMULATOR_QUESTIONS.filter((q) => Boolean(progress.questionScores[q.id])).length;
  const validQuizCorrect = QUIZ_BANK.filter((q) => progress.quizScores[q.id]?.correct).length;
  const streak = computeStreak(progress.studyDates);

  const topicScores: Record<string, { sum: number; count: number }> = {};
  for (const [id, score] of Object.entries(progress.questionScores)) {
    const q = SIMULATOR_QUESTIONS.find((item) => item.id === id);
    if (!q) continue;
    const avg = (score.correctness + score.depth + score.troubleshooting + score.communication + score.seniority) / 5;
    if (!topicScores[q.topic]) topicScores[q.topic] = { sum: 0, count: 0 };
    topicScores[q.topic].sum += avg;
    topicScores[q.topic].count += 1;
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-900/10 dark:border-white/[0.08] pb-6">
        <p className="text-xs font-medium text-teal-600 dark:text-teal-400">Progress</p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Real study progress &amp; self-assessment
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Stored strictly in this browser&apos;s localStorage. Learning docs only (excludes audit/governance files): {qSum.Complete} Complete · {qSum.Partial} Partial · {qSum['Needs Review']} Review · {qSum['Needs Hands-On Validation']} Sandbox Val.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-xl glass-panel p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Learning docs</p>
          <p className="mt-2 font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">
            {completedValid} / {learningDocs.length}
          </p>
        </div>
        <div className="rounded-xl glass-panel p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Labs completed</p>
          <p className="mt-2 font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">
            {labsDone} / {labs.length}
          </p>
        </div>
        <div className="rounded-xl glass-panel p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Quizzes correct</p>
          <p className="mt-2 font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">
            {validQuizCorrect} / {QUIZ_BANK.length}
          </p>
        </div>
        <div className="rounded-xl glass-panel p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Questions rated</p>
          <p className="mt-2 font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">
            {validRatedCount} / {SIMULATOR_QUESTIONS.length}
          </p>
        </div>
        <div className="rounded-xl glass-panel p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active streak</p>
          <p className="mt-2 font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">
            {streak} days
          </p>
        </div>
      </div>

      <section className="rounded-xl glass-panel p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Module completion (live content only)
        </h2>
        <div className="mt-4 space-y-4">
          {activeModules.map((mod) => {
            const done = mod.docIds.filter((id) => progress.completedDocIds.includes(id)).length;
            const pct = mod.docCount > 0 ? Math.round((done / mod.docCount) * 100) : 0;
            return (
              <div key={mod.id}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{mod.name}</span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {done}/{mod.docCount} ({pct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-teal-500 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl glass-panel p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Interview self-evaluation by topic
        </h2>
        {Object.keys(topicScores).length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            Rate answers inside Interview Practice to see your topic averages here.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-900/10 dark:divide-white/[0.08]">
            {Object.entries(topicScores).map(([topic, { sum, count }]) => (
              <div key={topic} className="flex items-center justify-between py-3 text-sm">
                <span className="text-slate-800 dark:text-slate-200">{topic}</span>
                <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                  {(sum / count).toFixed(1)} / 5.0 ({count} rated)
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
