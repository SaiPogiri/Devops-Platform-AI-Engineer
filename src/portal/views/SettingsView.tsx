import { useRef, useState } from 'react';
import { Download, Moon, RotateCcw, Sun, Upload } from 'lucide-react';
import { exportProgressJson, parseImportedProgress } from '../storage';
import { PWAInstallButton } from '../components/PWAInstallButton';
import type { UserProgress } from '../types';

interface SettingsViewProps {
  progress: UserProgress;
  onUpdateTheme: (theme: 'dark' | 'light') => void;
  onUpdateDailyGoal: (minutes: number) => void;
  onImportProgress: (next: UserProgress) => void;
  onResetProgress: () => void;
}

export function SettingsView({
  progress,
  onUpdateTheme,
  onUpdateDailyGoal,
  onImportProgress,
  onResetProgress,
}: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedProgress(text);
      onImportProgress(parsed);
      setStatusMessage('Progress backup imported successfully.');
    } catch {
      setStatusMessage('Could not import file. Please select a valid exported JSON backup.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">Settings</p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Preferences, backup &amp; offline app
        </h1>
      </div>

      {/* Appearance */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Appearance &amp; daily study goal
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">Color theme</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Dark mode default with optional high-contrast light mode.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onUpdateTheme(progress.theme === 'dark' ? 'light' : 'dark')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100"
          >
            {progress.theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                Switch to Light
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-sky-600" aria-hidden="true" />
                Switch to Dark
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">Daily study target</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Used on your Dashboard summary.
            </p>
          </div>
          <select
            value={progress.dailyGoalMinutes}
            onChange={(e) => onUpdateDailyGoal(Number(e.target.value))}
            aria-label="Daily study goal in minutes"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
          >
            <option value={30}>30 min / day</option>
            <option value={60}>60 min / day</option>
            <option value={90}>90 min / day</option>
            <option value={120}>120 min / day</option>
            <option value={180}>180 min / day</option>
          </select>
        </div>
      </section>

      {/* PWA */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Install as an app (PWA)
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Install this portal on Android or desktop for full-screen standalone access. Visited notes
          and core indexes are cached automatically by the service worker.
        </p>
        <div className="pt-1">
          <PWAInstallButton />
        </div>
      </section>

      {/* Backup / Restore */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Local progress backup &amp; restore
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Progress is stored exclusively in this browser&apos;s localStorage and does not sync
            between devices automatically. Export a JSON snapshot regularly to move progress between
            laptop and phone. The storage layer is abstracted so cloud sync can be plugged in later
            without rewriting the UI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              exportProgressJson(progress);
              setStatusMessage('Exported progress backup JSON.');
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {statusMessage && (
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">{statusMessage}</p>
        )}

        <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 text-xs font-medium text-red-600 dark:text-red-400 hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset all local progress
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs">
              <span className="text-red-700 dark:text-red-300">
                Clear completed topics, bookmarks, notes, lab statuses, and ratings?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                  setStatusMessage('All local progress has been reset.');
                }}
                className="rounded bg-red-600 px-3 py-1 font-medium text-white hover:bg-red-500"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded border border-slate-300 dark:border-slate-700 px-3 py-1 font-medium text-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
