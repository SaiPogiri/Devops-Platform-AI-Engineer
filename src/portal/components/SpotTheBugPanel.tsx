import { useState } from 'react';
import { Bug, CheckCircle2, XCircle } from 'lucide-react';
import { SPOT_THE_BUG_DRILLS } from '../../data/practiceDrills';

const STORAGE_KEY = 'devops-prep-bug-drills-v1';

function loadSolved(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function SpotTheBugPanel() {
  const [activeId, setActiveId] = useState(SPOT_THE_BUG_DRILLS[0].id);
  const [pickedLine, setPickedLine] = useState<number | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>(() => loadSolved());

  const active = SPOT_THE_BUG_DRILLS.find((d) => d.id === activeId) ?? SPOT_THE_BUG_DRILLS[0];
  const isCorrect = pickedLine === active.bugLineIndex;

  const chooseLine = (idx: number) => {
    setPickedLine(idx);
    if (idx === active.bugLineIndex && !solvedIds.includes(active.id)) {
      const next = [...solvedIds, active.id];
      setSolvedIds(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
    }
  };

  const selectDrill = (id: string) => {
    setActiveId(id);
    setPickedLine(null);
  };

  return (
    <div className="grid min-w-0 gap-5 lg:grid-cols-12">
      <div className="min-w-0 divide-y divide-slate-900/10 dark:divide-white/[0.08] rounded-xl glass-panel lg:col-span-4 lg:self-start">
        <div className="px-4 py-3 text-xs font-medium text-slate-600 dark:text-slate-400">
          {solvedIds.length} / {SPOT_THE_BUG_DRILLS.length} drills solved
        </div>
        {SPOT_THE_BUG_DRILLS.map((d) => {
          const selected = d.id === active.id;
          const solved = solvedIds.includes(d.id);
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => selectDrill(d.id)}
              className={`flex w-full items-start justify-between gap-2 px-4 py-3 text-left transition-colors ${
                selected
                  ? 'bg-teal-500/10 text-slate-900 dark:text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {d.domain} · {d.difficulty}
                </p>
                <p className="mt-0.5 text-sm font-medium line-clamp-2">{d.title}</p>
              </div>
              {solved && <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <div className="min-w-0 space-y-5 rounded-xl glass-panel p-4 sm:p-6 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/10 dark:border-white/[0.08] pb-3">
          <div className="flex items-center gap-2 text-xs font-medium text-teal-600 dark:text-teal-400">
            <Bug className="h-4 w-4" aria-hidden="true" />
            {active.domain} · {active.difficulty}
          </div>
          {pickedLine !== null && (
            <button
              type="button"
              onClick={() => setPickedLine(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              Reset attempt
            </button>
          )}
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            {active.title}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{active.prompt}</p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0B1120] py-2 font-mono text-xs leading-relaxed">
          {active.lines.map((line, idx) => {
            const picked = pickedLine === idx;
            const showCorrect = pickedLine !== null && idx === active.bugLineIndex;
            const showWrong = picked && !isCorrect;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => chooseLine(idx)}
                className={`flex w-full items-start gap-3 px-4 py-1 text-left transition-colors whitespace-pre ${
                  showCorrect
                    ? 'bg-emerald-500/20 text-emerald-200'
                    : showWrong
                      ? 'bg-rose-500/25 text-rose-200'
                      : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <span className="w-5 shrink-0 select-none text-right text-slate-500 tabular-nums">
                  {idx + 1}
                </span>
                <span>{line || ' '}</span>
              </button>
            );
          })}
        </div>

        {pickedLine !== null && (
          <div
            className={`space-y-4 rounded-xl border p-4 ${
              isCorrect
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : 'border-rose-500/40 bg-rose-500/10'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                  Spot on — line {active.bugLineIndex + 1} is the bug!
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-rose-500" aria-hidden="true" />
                  Not line {pickedLine + 1} — look at line {active.bugLineIndex + 1}:
                </>
              )}
            </div>
            <p className="text-sm text-slate-800 dark:text-slate-200">{active.explanation}</p>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">Production impact:</strong>{' '}
              {active.prodImpact}
            </p>
            <pre className="overflow-x-auto rounded-lg bg-[#0B1120] p-3.5 font-mono text-xs text-emerald-200">
              <code>{active.fixedSnippet}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
