import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownViewerProps {
  content: string;
}

export function MarkdownViewer({ content }: MarkdownViewerProps) {
  return (
    <article className="kb-prose max-w-none text-[15px] leading-[1.7] text-[#334155]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F172A] mb-4 pb-3 border-b border-[#E2E8F0]">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#0F172A] mt-10 mb-3 pt-2">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="font-display text-lg font-semibold text-[#0F172A] mt-7 mb-2">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="font-display text-base font-semibold text-[#0F172A] mt-5 mb-1.5">
              {children}
            </h4>
          ),
          p: ({ children }) => <p className="my-3.5 text-[#334155]">{children}</p>,
          ul: ({ children }) => (
            <ul className="my-3.5 list-disc space-y-1.5 pl-6 text-[#334155]">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="my-3.5 list-decimal space-y-1.5 pl-6 text-[#334155]">{children}</ol>
          ),
          li: ({ children }) => <li className="leading-[1.65]">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-5 rounded-lg border border-[#E2E8F0] bg-[#F8F9FB] px-5 py-3.5 text-sm text-[#475569]">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-8 border-[#E2E8F0]" />,
          a: ({ href, children }) => (
            <a
              href={href}
              target={href?.startsWith('http') ? '_blank' : undefined}
              rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="font-medium text-[#1D4ED8] underline underline-offset-4 decoration-[#1D4ED8]/35 hover:decoration-[#1D4ED8]"
            >
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="my-5 overflow-x-auto rounded-lg border border-[#E2E8F0]">
              <table className="w-full border-collapse text-left text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-[#F1F4F8] text-[#0F172A]">{children}</thead>,
          tbody: ({ children }) => <tbody className="divide-y divide-[#E2E8F0] bg-white">{children}</tbody>,
          th: ({ children }) => (
            <th className="px-4 py-2.5 text-xs font-semibold text-[#0F172A] whitespace-nowrap">
              {children}
            </th>
          ),
          td: ({ children }) => <td className="px-4 py-2.5 text-sm text-[#334155] align-top">{children}</td>,
          code: ({ className, children }) => {
            const isBlock = Boolean(className?.includes('language-'));
            const language = className?.replace('language-', '') ?? '';
            if (!isBlock) {
              return (
                <code className="rounded bg-[#F1F4F8] px-1.5 py-0.5 font-mono text-[13px] text-[#0F172A]">
                  {children}
                </code>
              );
            }
            return (
              <div className="my-5 overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#0F172A]">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[11px] font-mono text-[#94A3B8]">
                  <span>{language === 'mermaid' ? 'Mermaid diagram source' : language || 'code'}</span>
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-[#E2E8F0]">
                  <code>{children}</code>
                </pre>
              </div>
            );
          },
          pre: ({ children }) => <>{children}</>,
          strong: ({ children }) => <strong className="font-semibold text-[#0F172A]">{children}</strong>,
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
