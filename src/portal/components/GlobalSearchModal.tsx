import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, HelpCircle, Search, X } from 'lucide-react';
import { SIMULATOR_QUESTIONS } from '../../data/interviewQuestions';
import type { DocType, PortalRoute, SearchEntry } from '../types';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  searchIndex: SearchEntry[];
  onNavigate: (route: PortalRoute, param?: string) => void;
}

function renderHighlighted(text: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, idx) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={idx} className="rounded bg-teal-500/25 px-0.5 text-teal-900 dark:text-teal-200">
        {part}
      </mark>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

function buildSnippet(source: string, query: string): string {
  const q = query.trim().toLowerCase();
  if (!q) return source.slice(0, 140) + (source.length > 140 ? '…' : '');
  const idx = source.toLowerCase().indexOf(q);
  if (idx === -1) return source.slice(0, 140) + (source.length > 140 ? '…' : '');
  const start = Math.max(0, idx - 50);
  const end = Math.min(source.length, idx + q.length + 90);
  return `${start > 0 ? '…' : ''}${source.slice(start, end)}${end < source.length ? '…' : ''}`;
}

export function GlobalSearchModal({
  open,
  onClose,
  searchIndex,
  onNavigate,
}: GlobalSearchModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'question' | DocType>('all');
  const [diffFilter, setDiffFilter] = useState<string>('all');

  useEffect(() => {
    if (!open) return;
    const prevActive = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (e.shiftKey) {
          if (!active || active === first || !dialogRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
      prevActive?.focus?.();
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items: {
      id: string;
      type: 'doc' | 'question';
      badge: string;
      title: string;
      meta: string;
      snippet: string;
      onOpen: () => void;
    }[] = [];

    if (kindFilter !== 'question') {
      for (const entry of searchIndex) {
        if (kindFilter !== 'all' && entry.kind !== kindFilter) continue;
        if (diffFilter !== 'all' && entry.difficulty !== diffFilter) continue;
        const haystack = `${entry.title} ${entry.moduleName} ${entry.headings} ${entry.body} ${entry.commands} ${entry.urls.join(' ')}`.toLowerCase();
        if (q && !haystack.includes(q)) continue;
        const snippetSource =
          q && entry.commands.toLowerCase().includes(q) ? entry.commands : entry.body;
        items.push({
          id: `doc-${entry.id}`,
          type: 'doc',
          badge: entry.kind,
          title: entry.title,
          meta: `${entry.moduleName} · ${entry.difficulty}`,
          snippet: buildSnippet(snippetSource, q),
          onOpen: () => {
            onNavigate('learn', entry.id);
            onClose();
          },
        });
      }
    }

    if (kindFilter === 'all' || kindFilter === 'question') {
      for (const question of SIMULATOR_QUESTIONS) {
        const diffLabel =
          question.level === 'Beginner (L0–L2)'
            ? 'Beginner'
            : question.level === '4–5 yrs'
              ? 'Intermediate'
              : question.level === 'Architect'
                ? 'Architect'
                : 'Senior';
        if (diffFilter !== 'all' && diffLabel !== diffFilter) continue;
        const haystack = `${question.question} ${question.topic} ${question.shortAnswer} ${question.detailedAnswer} ${question.commandsOrConfig ?? ''}`.toLowerCase();
        if (q && !haystack.includes(q)) continue;
        items.push({
          id: `q-${question.id}`,
          type: 'question',
          badge: 'question',
          title: question.question,
          meta: `${question.topic} · ${question.level}`,
          snippet: buildSnippet(question.shortAnswer, q),
          onOpen: () => {
            onNavigate('practice', question.id);
            onClose();
          },
        });
      }
    }

    return items.slice(0, 30);
  }, [query, kindFilter, diffFilter, searchIndex, onNavigate, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global knowledge base search"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/70 p-4 pt-[8vh] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-900/10 dark:border-white/[0.08] px-4 py-3">
          <Search className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, kubectl commands, scenarios, URLs, questions…"
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-slate-900/10 dark:border-white/[0.08] bg-slate-50 dark:bg-slate-900/60 px-4 py-2 text-xs">
          <select
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value as 'all' | 'question' | DocType)}
            aria-label="Filter by content type"
            className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200"
          >
            <option value="all">All content</option>
            <option value="note">Study notes</option>
            <option value="question">Interview questions</option>
            <option value="lab">Practical labs</option>
            <option value="troubleshooting">Troubleshooting</option>
            <option value="system-design">System design</option>
            <option value="project">Projects</option>
            <option value="cheat-sheet">Cheat sheets</option>
            <option value="glossary">Glossary</option>
            <option value="governance">Audit &amp; Governance</option>
          </select>

          <select
            value={diffFilter}
            onChange={(e) => setDiffFilter(e.target.value)}
            aria-label="Filter by difficulty"
            className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200"
          >
            <option value="all">All levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Senior">Senior</option>
            <option value="Architect">Architect</option>
          </select>

          <span className="ml-auto font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {results.length} results
          </span>
        </div>

        <div className="overflow-y-auto divide-y divide-slate-900/10 dark:divide-white/[0.08]">
          {results.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching notes, commands, or questions found.
            </p>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onOpen}
                className="flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                {item.type === 'question' ? (
                  <HelpCircle className="mt-0.5 h-4 w-4 text-teal-500 shrink-0" aria-hidden="true" />
                ) : (
                  <BookOpen className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-white line-clamp-1">
                    {renderHighlighted(item.title, query)}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.meta} · {item.badge}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                    {renderHighlighted(item.snippet, query)}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
