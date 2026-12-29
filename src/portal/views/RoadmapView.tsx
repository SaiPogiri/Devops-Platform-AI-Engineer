import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { LEARNING_LEVELS } from '../../data/universityCatalog';
import type { ContentManifest, PortalRoute, UserProgress } from '../types';

interface RoadmapViewProps {
  manifest: ContentManifest;
  progress: UserProgress;
  onNavigate: (route: PortalRoute, param?: string) => void;
}

export function RoadmapView({ manifest, progress, onNavigate }: RoadmapViewProps) {
  return (
    <div className="min-w-0 space-y-8">
      <div className="border-b border-slate-900/10 dark:border-white/[0.08] pb-6">
        <p className="text-xs font-medium text-teal-600 dark:text-teal-400">Learning Roadmap</p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Zero to Architect: Levels 0 through 6
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Every module and completion count below is loaded dynamically from real repository lessons.
        </p>
      </div>

      <div className="space-y-5">
        {LEARNING_LEVELS.map((lvl) => {
          const mods = manifest.modules.filter((m) => m.level === lvl.id);
          const docs = manifest.docs.filter((d) => d.level === lvl.id);
          const done = docs.filter((d) => progress.completedDocIds.includes(d.id)).length;
          const pct = docs.length > 0 ? Math.round((done / docs.length) * 100) : 0;

          return (
            <section
              key={lvl.id}
              className="rounded-xl glass-panel p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-teal-600 dark:text-teal-400">{lvl.id} · {lvl.audience}</p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-white">{lvl.title}</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{lvl.subtitle}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-sm font-medium text-slate-900 dark:text-white tabular-nums">
                    {done}/{docs.length} lessons ({pct}%)
                  </p>
                  <div className="mt-1.5 h-1.5 w-32 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-teal-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>

              {mods.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {mods.map((mod) => {
                    const available = mod.status === 'available';
                    const modDone = mod.docIds.filter((id) => progress.completedDocIds.includes(id)).length;
                    return (
                      <div
                        key={mod.id}
                        className={`rounded-lg border p-3.5 text-xs ${
                          available
                            ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60'
                            : 'border-dashed border-slate-300 dark:border-slate-800 opacity-75'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-white">{mod.name}</span>
                          {available && modDone === mod.docCount && mod.docCount > 0 && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
                          )}
                        </div>
                        <p className="mt-1 text-slate-500 dark:text-slate-400">
                          {available
                            ? `${mod.qualityStatus} · ${modDone}/${mod.docCount} read · ${mod.estMinutes}m`
                            : 'Planned'}
                        </p>
                        {available && (
                          <button
                            type="button"
                            onClick={() => onNavigate('courses', mod.docIds[0])}
                            className="mt-2.5 inline-flex items-center gap-1 font-medium text-teal-600 dark:text-teal-400 hover:underline"
                          >
                            Open course
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
