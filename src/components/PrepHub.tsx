import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Bookmark, CheckSquare, Search, Square } from 'lucide-react';
import { DOC_GROUPS, KNOWLEDGE_DOCS } from '../data/kbCatalog';
import { InterviewSimulator } from './InterviewSimulator';
import { MarkdownViewer } from './MarkdownViewer';

interface PrepHubProps {
  onBackToPortfolio: () => void;
}

interface HubPrefs {
  completedDocIds: string[];
  bookmarkedDocIds: string[];
}

const HUB_STORAGE_KEY = 'sai-prep-hub-v1';

function loadHubPrefs(): HubPrefs {
  try {
    const raw = localStorage.getItem(HUB_STORAGE_KEY);
    if (!raw) return { completedDocIds: [], bookmarkedDocIds: [] };
    const parsed = JSON.parse(raw) as Partial<HubPrefs>;
    return {
      completedDocIds: Array.isArray(parsed.completedDocIds) ? parsed.completedDocIds : [],
      bookmarkedDocIds: Array.isArray(parsed.bookmarkedDocIds) ? parsed.bookmarkedDocIds : [],
    };
  } catch {
    return { completedDocIds: [], bookmarkedDocIds: [] };
  }
}

export function PrepHub({ onBackToPortfolio }: PrepHubProps) {
  const [mode, setMode] = useState<'docs' | 'simulator'>('docs');
  const [selectedDocId, setSelectedDocId] = useState<string>('kb-index');
  const [searchQuery, setSearchQuery] = useState('');
  const [prefs, setPrefs] = useState<HubPrefs>(() => loadHubPrefs());

  useEffect(() => {
    try {
      localStorage.setItem(HUB_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage restrictions.
    }
  }, [prefs]);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return KNOWLEDGE_DOCS;
    return KNOWLEDGE_DOCS.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) ||
        doc.group.toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeDoc =
    KNOWLEDGE_DOCS.find((doc) => doc.id === selectedDocId) ?? KNOWLEDGE_DOCS[0];

  const isCompleted = prefs.completedDocIds.includes(activeDoc.id);
  const isBookmarked = prefs.bookmarkedDocIds.includes(activeDoc.id);

  const toggleCompleted = (id: string) => {
    setPrefs((prev) => ({
      ...prev,
      completedDocIds: prev.completedDocIds.includes(id)
        ? prev.completedDocIds.filter((item) => item !== id)
        : [...prev.completedDocIds, id],
    }));
  };

  const toggleBookmarked = (id: string) => {
    setPrefs((prev) => ({
      ...prev,
      bookmarkedDocIds: prev.bookmarkedDocIds.includes(id)
        ? prev.bookmarkedDocIds.filter((item) => item !== id)
        : [...prev.bookmarkedDocIds, id],
    }));
  };

  const completionPct = Math.round(
    (prefs.completedDocIds.length / KNOWLEDGE_DOCS.length) * 100
  );

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10 lg:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-6 border-b border-[#E2E8F0] pb-8 lg:flex-row lg:items-end">
        <div>
          <button
            type="button"
            onClick={onBackToPortfolio}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#1D4ED8] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Portfolio
          </button>
          <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Interview Preparation Knowledge Base
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#475569]">
            Live reader for repository Markdown docs plus a self-evaluated interview simulator.{' '}
            <span className="font-mono text-[#0F172A] tabular-nums">
              {prefs.completedDocIds.length}/{KNOWLEDGE_DOCS.length} docs read ({completionPct}%)
            </span>
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Prep Hub mode"
          className="inline-flex items-center gap-1 rounded-lg bg-[#F1F4F8] p-1 self-start lg:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'docs'}
            onClick={() => setMode('docs')}
            className={`min-h-[38px] rounded-md px-4 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              mode === 'docs'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Knowledge Base
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'simulator'}
            onClick={() => setMode('simulator')}
            className={`min-h-[38px] rounded-md px-4 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              mode === 'simulator'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Interview Simulator
          </button>
        </div>
      </div>

      {mode === 'simulator' ? (
        <div className="pt-8">
          <InterviewSimulator />
        </div>
      ) : (
        <div className="grid gap-8 pt-8 lg:grid-cols-12">
          <aside className="space-y-5 lg:col-span-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search docs, commands, topics..."
                aria-label="Search knowledge base documents"
                className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2.5 pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8]"
              />
            </div>

            <div className="space-y-5 rounded-xl border border-[#E2E8F0] bg-white p-4">
              {DOC_GROUPS.map((group) => {
                const docs = filteredDocs.filter((d) => d.group === group);
                if (docs.length === 0) return null;
                return (
                  <div key={group}>
                    <p className="px-2 pb-1.5 text-[11px] font-semibold text-[#64748B]">
                      {group}
                    </p>
                    <div className="space-y-0.5">
                      {docs.map((doc) => {
                        const selected = doc.id === activeDoc.id;
                        const done = prefs.completedDocIds.includes(doc.id);
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => setSelectedDocId(doc.id)}
                            className={`flex w-full items-start justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors ${
                              selected
                                ? 'bg-[#EFF6FF] font-semibold text-[#1D4ED8]'
                                : 'text-[#334155] hover:bg-[#F8F9FB]'
                            }`}
                          >
                            <span className="leading-snug">{doc.title}</span>
                            {done && (
                              <span className="font-mono text-[11px] text-[#1D4ED8] shrink-0">
                                Done
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {filteredDocs.length === 0 && (
                <p className="px-2 py-4 text-sm text-[#64748B]">
                  No documents matched &ldquo;{searchQuery}&rdquo;.
                </p>
              )}
            </div>
          </aside>

          <main className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 lg:col-span-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div className="min-w-0">
                <p className="font-mono text-xs text-[#64748B] truncate">{activeDoc.path}</p>
                <p className="mt-1 text-xs text-[#475569]">
                  {activeDoc.group} · {activeDoc.status}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleBookmarked(activeDoc.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isBookmarked
                      ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                      : 'border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  {isBookmarked ? 'Saved' : 'Bookmark'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompleted(activeDoc.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isCompleted
                      ? 'border-[#0F172A] bg-[#0F172A] text-white'
                      : 'border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {isCompleted ? (
                    <>
                      <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      Completed
                    </>
                  ) : (
                    <>
                      <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      Mark Read
                    </>
                  )}
                </button>
              </div>
            </div>

            <MarkdownViewer content={activeDoc.content} />
          </main>
        </div>
      )}
    </div>
  );
}
