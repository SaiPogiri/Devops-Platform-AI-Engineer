import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckSquare,
  Clock,
  ExternalLink,
  Search,
  Square,
} from 'lucide-react';
import { loadMarkdownDoc } from '../contentLoader';
import { RichMarkdownViewer } from '../components/RichMarkdownViewer';
import type { ContentManifest, DocEntry, PortalRoute, UserProgress } from '../types';

interface LearnViewProps {
  manifest: ContentManifest;
  activeDocId?: string;
  progress: UserProgress;
  isDark: boolean;
  onNavigate: (route: PortalRoute, param?: string) => void;
  onToggleComplete: (docId: string) => void;
  onMarkVisited: (docId: string) => void;
  onToggleBookmark: (docId: string) => void;
  onSaveNote: (docId: string, text: string) => void;
}

export function LearnView({
  manifest,
  activeDocId,
  progress,
  isDark,
  onNavigate,
  onToggleComplete,
  onMarkVisited,
  onToggleBookmark,
  onSaveNote,
}: LearnViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'planned'>('all');
  const [docContent, setDocContent] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [inNoteQuery, setInNoteQuery] = useState('');
  const [showTocMobile, setShowTocMobile] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  const activeDoc: DocEntry | undefined = activeDocId
    ? manifest.docs.find((d) => d.id === activeDocId)
    : undefined;

  useEffect(() => {
    if (!activeDoc) return;
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    setInNoteQuery('');
    setReadProgress(0);
    onMarkVisited(activeDoc.id);

    loadMarkdownDoc(activeDoc.file)
      .then((text) => {
        if (!cancelled) {
          setDocContent(text);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load note.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeDoc, onMarkVisited]);

  useEffect(() => {
    if (!activeDoc) return;
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setReadProgress(100);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100))));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeDoc]);

  const filteredModules = useMemo(() => {
    return manifest.modules.filter((m) => {
      if (statusFilter === 'available') return m.status === 'available';
      if (statusFilter === 'planned') return m.status === 'planned';
      return true;
    });
  }, [manifest.modules, statusFilter]);

  const inNoteMatches = useMemo(() => {
    const q = inNoteQuery.trim().toLowerCase();
    if (!q || !docContent) return null;
    const matches = docContent
      .split('\n')
      .map((line, i) => ({ line: line.trim(), lineNum: i + 1 }))
      .filter((item) => item.line.toLowerCase().includes(q))
      .slice(0, 8);
    return matches;
  }, [inNoteQuery, docContent]);

  if (activeDoc) {
    const docIdx = manifest.docs.findIndex((d) => d.id === activeDoc.id);
    const prevDoc = docIdx > 0 ? manifest.docs[docIdx - 1] : null;
    const nextDoc = docIdx >= 0 && docIdx < manifest.docs.length - 1 ? manifest.docs[docIdx + 1] : null;
    const relatedDocs = manifest.docs
      .filter((d) => d.id !== activeDoc.id && (d.moduleId === activeDoc.moduleId || d.category === activeDoc.category))
      .slice(0, 4);
    const completed = progress.completedDocIds.includes(activeDoc.id);
    const bookmarked = progress.bookmarkedDocIds.includes(activeDoc.id);
    const personalNote = progress.personalNotes[activeDoc.id] ?? '';

    return (
      <div className="min-w-0 space-y-6">
        <div className="fixed left-0 top-14 z-30 h-0.5 w-full bg-transparent lg:left-64 lg:w-[calc(100%-16rem)]">
          <div className="h-full bg-teal-500 transition-[width] duration-150" style={{ width: `${readProgress}%` }} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b border-slate-900/10 dark:border-white/[0.08] pb-4">
          <div className="min-w-0 max-w-full">
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-teal-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All modules
            </button>
            <p className="mt-1 break-words [overflow-wrap:anywhere] font-mono text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
              {activeDoc.path} · {activeDoc.qualityStatus} · {activeDoc.difficulty} · {activeDoc.estMinutes} min · {readProgress}% read
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Audit note: {activeDoc.qualityReason}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleBookmark(activeDoc.id)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                bookmarked
                  ? 'border-teal-500 bg-teal-500/15 text-teal-700 dark:text-teal-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              {bookmarked ? 'Saved' : 'Bookmark'}
            </button>
            <button
              type="button"
              onClick={() => onToggleComplete(activeDoc.id)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                completed
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {completed ? (
                <>
                  <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  Completed
                </>
              ) : (
                <>
                  <Square className="h-3.5 w-3.5" aria-hidden="true" />
                  Mark complete
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile TOC toggle */}
        {activeDoc.headings.length > 0 && (
          <div className="xl:hidden">
            <button
              type="button"
              onClick={() => setShowTocMobile((prev) => !prev)}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              {showTocMobile ? 'Hide contents' : `Table of contents (${activeDoc.headings.length})`}
            </button>
            {showTocMobile && (
              <ul className="mt-2 space-y-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-xs">
                {activeDoc.headings.map((h) => (
                  <li key={`${h.id}-${h.level}`} className={h.level === 3 ? 'pl-4' : ''}>
                    <a
                      href={`#${h.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' });
                        setShowTocMobile(false);
                      }}
                      className="text-slate-600 dark:text-slate-300 hover:text-teal-500"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="grid min-w-0 gap-6 sm:gap-8 xl:grid-cols-12">
          <div className="min-w-0 space-y-6 sm:space-y-8 xl:col-span-9">
            <div className="min-w-0 overflow-hidden rounded-xl glass-panel p-4 sm:p-6 lg:p-8">
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={inNoteQuery}
                    onChange={(e) => setInNoteQuery(e.target.value)}
                    placeholder="Find inside this note…"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 py-1.5 pl-8 pr-3 text-xs text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                </div>
                {activeDoc.hasCostWarning && (
                  <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                    Cloud-cost warning inside
                  </span>
                )}
                {activeDoc.needsVerification && (
                  <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                    Contains [VERIFY WITH USER] prompts
                  </span>
                )}
              </div>

              {inNoteMatches && (
                <div className="mb-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 text-xs">
                  <p className="font-medium text-slate-500 dark:text-slate-400 mb-2">
                    {inNoteMatches.length} matching lines
                  </p>
                  {inNoteMatches.map((m) => (
                    <p key={m.lineNum} className="truncate font-mono text-[11px] text-slate-700 dark:text-slate-300 py-0.5">
                      <span className="text-teal-500 mr-2">L{m.lineNum}</span>
                      {m.line}
                    </p>
                  ))}
                </div>
              )}

              {loading && (
                <p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                  Loading Markdown note…
                </p>
              )}
              {loadError && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300">
                  {loadError}
                </div>
              )}
              {!loading && !loadError && (
                <RichMarkdownViewer
                  content={docContent}
                  isDark={isDark}
                  currentDocPath={activeDoc.path}
                  availableDocIds={new Set(manifest.docs.map((d) => d.id))}
                  onInternalDocClick={(docId) => onNavigate('courses', docId)}
                />
              )}
            </div>

            {/* Personal Revision Notes */}
            <div className="rounded-xl glass-panel p-6">
              <label
                htmlFor="personal-revision-note"
                className="font-display text-base font-semibold text-slate-900 dark:text-white"
              >
                Personal Revision Notes
              </label>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Auto-saved locally in this browser for this note only.
              </p>
              <textarea
                id="personal-revision-note"
                rows={4}
                value={personalNote}
                onChange={(e) => onSaveNote(activeDoc.id, e.target.value)}
                placeholder="Write your own takeaways, resume verification answers, or follow-up questions to revisit…"
                className="mt-3 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 p-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>

            {/* Prev / Next Navigation */}
            <div className="grid min-w-0 gap-3 sm:gap-4 sm:grid-cols-2">
              {prevDoc ? (
                <button
                  type="button"
                  onClick={() => onNavigate('learn', prevDoc.id)}
                  className="min-w-0 rounded-xl glass-panel p-4 text-left hover:border-teal-500/60 transition-colors"
                >
                  <p className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Previous
                  </p>
                  <p className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-white">
                    {prevDoc.title}
                  </p>
                </button>
              ) : (
                <div className="hidden sm:block" />
              )}
              {nextDoc && (
                <button
                  type="button"
                  onClick={() => onNavigate('learn', nextDoc.id)}
                  className="min-w-0 rounded-xl glass-panel p-4 text-left sm:text-right hover:border-teal-500/60 transition-colors"
                >
                  <p className="inline-flex items-center sm:justify-end gap-1 text-xs text-slate-500 dark:text-slate-400">
                    Next
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </p>
                  <p className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-white">
                    {nextDoc.title}
                  </p>
                </button>
              )}
            </div>
          </div>

          <aside className="hidden space-y-6 xl:block xl:col-span-3">
            <div className="sticky top-20 space-y-6">
              {activeDoc.headings.length > 0 && (
                <div className="rounded-xl glass-panel p-4">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">On this page</p>
                  <ul className="mt-3 space-y-1.5 text-xs">
                    {activeDoc.headings.map((h) => (
                      <li key={`${h.id}-${h.level}`} className={h.level === 3 ? 'pl-3' : ''}>
                        <a
                          href={`#${h.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="block leading-snug text-slate-500 dark:text-slate-400 hover:text-teal-500"
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeDoc.urls.length > 0 && (
                <div className="rounded-xl glass-panel p-4">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">Official references</p>
                  <ul className="mt-3 space-y-2 text-xs">
                    {activeDoc.urls.slice(0, 6).map((url) => (
                      <li key={url}>
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-start gap-1.5 break-all text-teal-600 dark:text-teal-400 hover:underline"
                        >
                          <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{url.replace(/^https:\/\//, '').slice(0, 42)}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {relatedDocs.length > 0 && (
                <div className="rounded-xl glass-panel p-4">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">Related topics</p>
                  <ul className="mt-3 space-y-2 text-xs">
                    {relatedDocs.map((rd) => (
                      <li key={rd.id}>
                        <button
                          type="button"
                          onClick={() => onNavigate('learn', rd.id)}
                          className="text-left text-slate-600 dark:text-slate-300 hover:text-teal-500"
                        >
                          {rd.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-900/10 dark:border-white/[0.08] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-teal-600 dark:text-teal-400">Learning Modules</p>
          <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Knowledge base catalog
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Dynamically indexed from repository Markdown files at build time.
          </p>
        </div>

        <div className="inline-flex max-w-full flex-wrap rounded-lg bg-slate-200/70 dark:bg-slate-800/80 p-1 self-start">
          {(['all', 'available', 'planned'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                statusFilter === tab
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredModules.map((mod) => {
          const completedInMod = mod.docIds.filter((id) =>
            progress.completedDocIds.includes(id)
          ).length;
          const pct = mod.docCount > 0 ? Math.round((completedInMod / mod.docCount) * 100) : 0;
          const firstDocId = mod.docIds[0];

          return (
            <article
              key={mod.id}
              className={`flex flex-col rounded-xl border p-5 transition-colors ${
                mod.status === 'available'
                  ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-teal-500/50'
                  : 'border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/30 opacity-80'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{mod.category} · {mod.difficulty}</span>
                <span className="font-mono tabular-nums">
                  {mod.status === 'available' ? `${mod.qualityStatus} · ${mod.docCount}` : 'Planned'}
                </span>
              </div>

              <h2 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
                {mod.name}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 flex-1">
                {mod.description}
              </p>

              {mod.status === 'available' ? (
                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {mod.estMinutes} min total
                    </span>
                    <span className="font-mono">
                      {completedInMod}/{mod.docCount} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-teal-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('learn', firstDocId)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-600 dark:text-teal-400 hover:underline underline-offset-4"
                  >
                    Open module
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <p className="mt-5 text-xs text-slate-500 dark:text-slate-500">
                  Status: Planned — derived from curriculum-manifest.json.
                </p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
