import { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import yaml from 'highlight.js/lib/languages/yaml';
import json from 'highlight.js/lib/languages/json';
import python from 'highlight.js/lib/languages/python';
import typescript from 'highlight.js/lib/languages/typescript';
import javascript from 'highlight.js/lib/languages/javascript';
import ini from 'highlight.js/lib/languages/ini';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import sql from 'highlight.js/lib/languages/sql';
import xml from 'highlight.js/lib/languages/xml';
import groovy from 'highlight.js/lib/languages/groovy';
import powershell from 'highlight.js/lib/languages/powershell';
import { Check, Copy } from 'lucide-react';
import { MermaidBlock } from './MermaidBlock';

hljs.registerLanguage('bash', bash);
hljs.registerLanguage('sh', bash);
hljs.registerLanguage('shell', bash);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('yml', yaml);
hljs.registerLanguage('json', json);
hljs.registerLanguage('python', python);
hljs.registerLanguage('py', python);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('ts', typescript);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('js', javascript);
hljs.registerLanguage('hcl', ini);
hljs.registerLanguage('terraform', ini);
hljs.registerLanguage('rego', ini);
hljs.registerLanguage('dockerfile', dockerfile);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('groovy', groovy);
hljs.registerLanguage('powershell', powershell);
hljs.registerLanguage('ps1', powershell);

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function nodeText(children: React.ReactNode): string {
  if (typeof children === 'string') return children;
  if (typeof children === 'number') return String(children);
  if (Array.isArray(children)) return children.map(nodeText).join('');
  if (children && typeof children === 'object' && 'props' in children) {
    const el = children as { props?: { children?: React.ReactNode } };
    return nodeText(el.props?.children ?? '');
  }
  return '';
}

interface CodeBlockProps {
  language: string;
  code: string;
  isDark: boolean;
}

function CodeBlock({ language, code, isDark }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const highlighted = useMemo(() => {
    const lang = language.toLowerCase();
    try {
      if (lang && hljs.getLanguage(lang)) {
        return hljs.highlight(code, { language: lang }).value;
      }
      return hljs.highlightAuto(code).value;
    } catch {
      return '';
    }
  }, [code, language]);

  if (language.toLowerCase() === 'mermaid') {
    return <MermaidBlock chart={code} isDark={isDark} />;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore restricted clipboard errors.
    }
  };

  return (
    <div className="my-5 w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-[#0F172A]">
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-[#111827] px-3 sm:px-4 py-2 text-xs text-slate-400">
        <span className="truncate font-mono">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="w-full max-w-full overflow-x-auto overscroll-x-contain p-3 sm:p-4 font-mono text-[12px] sm:text-[13px] leading-relaxed text-slate-100">
        {highlighted ? (
          <code className="hljs" dangerouslySetInnerHTML={{ __html: highlighted }} />
        ) : (
          <code>{code}</code>
        )}
      </pre>
    </div>
  );
}

interface RichMarkdownViewerProps {
  content: string;
  isDark: boolean;
  currentDocPath?: string;
  onInternalDocClick?: (resolvedDocId: string) => void;
  availableDocIds?: Set<string>;
}

function resolveRelativeMdToDocId(currentPath: string | undefined, href: string): string | null {
  const cleanHref = href.split('#')[0].trim();
  if (!cleanHref.endsWith('.md')) return null;
  const baseParts = (currentPath ?? '').split('/').slice(0, -1);
  for (const part of cleanHref.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') baseParts.pop();
    else baseParts.push(part);
  }
  const normalized = baseParts.join('/');
  return normalized.replace(/\.md$/, '').replace(/\//g, '__');
}

export function RichMarkdownViewer({
  content,
  isDark,
  currentDocPath,
  onInternalDocClick,
  availableDocIds,
}: RichMarkdownViewerProps) {
  return (
    <article className="prose-fit w-full max-w-none min-w-0 text-[14.5px] sm:text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="font-display mb-5 border-b border-slate-900/10 dark:border-white/[0.08] pb-4 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {children}
            </h1>
          ),
          h2: ({ children }) => {
            const id = slugify(nodeText(children));
            return (
              <h2
                id={id}
                className="scroll-mt-24 font-display mt-10 mb-3 text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
              >
                {children}
              </h2>
            );
          },
          h3: ({ children }) => {
            const id = slugify(nodeText(children));
            return (
              <h3
                id={id}
                className="scroll-mt-24 font-display mt-7 mb-2 text-lg font-semibold text-slate-900 dark:text-slate-100"
              >
                {children}
              </h3>
            );
          },
          h4: ({ children }) => (
            <h4 className="font-display mt-5 mb-1.5 text-base font-semibold text-slate-900 dark:text-slate-100">
              {children}
            </h4>
          ),
          p: ({ children }) => <p className="my-3.5">{children}</p>,
          ul: ({ children }) => <ul className="my-3.5 list-disc space-y-1.5 pl-6">{children}</ul>,
          ol: ({ children }) => <ol className="my-3.5 list-decimal space-y-1.5 pl-6">{children}</ol>,
          li: ({ children }) => <li className="leading-[1.7]">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70 px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-8 border-slate-200 dark:border-slate-800" />,
          a: ({ href, children }) => {
            const external = Boolean(href?.startsWith('http'));
            const candidateDocId =
              !external && href && onInternalDocClick
                ? resolveRelativeMdToDocId(currentDocPath, href)
                : null;
            const matchesDoc =
              candidateDocId && (!availableDocIds || availableDocIds.has(candidateDocId));

            if (matchesDoc && candidateDocId && onInternalDocClick) {
              return (
                <a
                  href={`#/courses/${encodeURIComponent(candidateDocId)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onInternalDocClick(candidateDocId);
                  }}
                  className="font-medium text-teal-700 dark:text-teal-300 underline underline-offset-4 decoration-teal-500/40 hover:decoration-teal-400"
                >
                  {children}
                </a>
              );
            }

            return (
              <a
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                className="font-medium text-teal-700 dark:text-teal-300 underline underline-offset-4 decoration-teal-500/40 hover:decoration-teal-400"
              >
                {children}
              </a>
            );
          },
          table: ({ children }) => (
            <div className="my-5 w-full max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full min-w-[480px] border-collapse text-left text-xs sm:text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-slate-900/10 dark:divide-white/[0.08] bg-white dark:bg-slate-950/60">
              {children}
            </tbody>
          ),
          th: ({ children }) => (
            <th className="px-4 py-2.5 text-xs font-semibold whitespace-nowrap">{children}</th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-2.5 align-top text-slate-700 dark:text-slate-300">{children}</td>
          ),
          code: ({ className, children }) => {
            const match = className?.match(/language-([\w-]+)/);
            const raw = nodeText(children).replace(/\n$/, '');
            if (!match && !raw.includes('\n')) {
              return (
                <code className="break-words [overflow-wrap:anywhere] rounded bg-slate-200/75 dark:bg-white/[0.08] px-1.5 py-0.5 font-mono text-[12px] sm:text-[13px] text-slate-900 dark:text-teal-200">
                  {children}
                </code>
              );
            }
            return <CodeBlock language={match?.[1] ?? ''} code={raw} isDark={isDark} />;
          },
          pre: ({ children }) => <>{children}</>,
          strong: ({ children }) => (
            <strong className="font-semibold text-slate-900 dark:text-white">{children}</strong>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
