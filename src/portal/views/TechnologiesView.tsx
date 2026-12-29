import { ArrowRight } from 'lucide-react';
import type { ContentManifest, PortalRoute } from '../types';

interface TechnologiesViewProps {
  manifest: ContentManifest;
  onNavigate: (route: PortalRoute, param?: string) => void;
}

export function TechnologiesView({ manifest, onNavigate }: TechnologiesViewProps) {
  const categories = Array.from(new Set(manifest.modules.map((m) => m.category)));

  return (
    <div className="min-w-0 space-y-6">
      <div className="border-b border-slate-900/10 dark:border-white/[0.08] pb-6">
        <p className="text-xs font-medium text-teal-600 dark:text-teal-400">Technologies</p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Browse by engineering domain
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Live technology directory generated from `manifest.json` — zero hardcoded stubs.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const mods = manifest.modules.filter((m) => m.category === cat);
          const totalDocs = mods.reduce((sum, m) => sum + m.docCount, 0);
          const firstDoc = mods.find((m) => m.docIds.length > 0)?.docIds[0];

          return (
            <div
              key={cat}
              className={`rounded-xl border p-5 flex flex-col ${
                totalDocs > 0
                  ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70'
                  : 'border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 opacity-75'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{mods.map((m) => m.level ?? 'L0').filter((v, i, a) => a.indexOf(v) === i).join(' / ')}</span>
                <span className="font-mono tabular-nums">{totalDocs > 0 ? `${totalDocs} lessons` : 'Planned'}</span>
              </div>
              <h2 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">{cat}</h2>
              <ul className="mt-2.5 flex-1 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                {mods.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">{m.name}</span>
                    <span className="shrink-0 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      {m.qualityStatus}
                    </span>
                  </li>
                ))}
              </ul>
              {firstDoc && (
                <button
                  type="button"
                  onClick={() => onNavigate('courses', firstDoc)}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-teal-600 dark:text-teal-400 hover:underline"
                >
                  Explore lessons
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
