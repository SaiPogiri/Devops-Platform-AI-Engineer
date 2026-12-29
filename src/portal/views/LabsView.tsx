import { AlertTriangle, ArrowRight, Clock } from 'lucide-react';
import { InteractiveVisualizers } from '../components/InteractiveVisualizers';
import type { ContentManifest, LabStatus, PortalRoute, UserProgress } from '../types';

interface LabsViewProps {
  manifest: ContentManifest;
  progress: UserProgress;
  onNavigate: (route: PortalRoute, param?: string) => void;
  onUpdateLabStatus: (docId: string, status: LabStatus) => void;
}

const STATUS_OPTIONS: { value: LabStatus; label: string }[] = [
  { value: 'not_started', label: 'Not started' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'needs_revision', label: 'Needs revision' },
];

export function LabsView({
  manifest,
  progress,
  onNavigate,
  onUpdateLabStatus,
}: LabsViewProps) {
  const labs = manifest.docs.filter((d) => d.docType === 'lab');

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">Practical Labs</p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Hands-on lab directory
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Interactive architecture labs run right in your browser. Labs that can trigger cloud charges always warn before any apply step.
        </p>
      </div>

      <InteractiveVisualizers />

      <div className="grid gap-5 lg:grid-cols-2">
        {labs.map((lab) => {
          const status = progress.labStatuses[lab.id] ?? 'not_started';
          return (
            <article
              key={lab.id}
              className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  {lab.difficulty} ·{' '}
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {lab.estMinutes} min read
                  </span>
                </span>
                {lab.hasCostWarning ? (
                  <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    Cloud-cost warning
                  </span>
                ) : (
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">
                    Free / local
                  </span>
                )}
              </div>

              <h2 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">
                {lab.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 flex-1">
                {lab.summary}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
                <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  Status
                  <select
                    value={status}
                    onChange={(e) => onUpdateLabStatus(lab.id, e.target.value as LabStatus)}
                    className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  onClick={() => onNavigate('learn', lab.id)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline underline-offset-4"
                >
                  Open lab guide
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
