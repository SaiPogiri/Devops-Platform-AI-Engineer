import { useEffect, useId, useState } from 'react';

interface MermaidBlockProps {
  chart: string;
  isDark: boolean;
}

export function MermaidBlock({ chart, isDark }: MermaidBlockProps) {
  const rawId = useId();
  const safeId = `mermaid-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showSource, setShowSource] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import('mermaid')).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: isDark ? 'dark' : 'default',
          fontFamily: 'Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif',
        });
        const { svg: rendered } = await mermaid.render(`${safeId}-${Date.now()}`, chart.trim());
        if (!cancelled) {
          setSvg(rendered);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError('Diagram preview unavailable — showing Mermaid source.');
          setSvg(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [chart, isDark, safeId]);

  return (
    <div className="my-6 w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/10 dark:border-white/[0.08] px-3 sm:px-4 py-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-mono">Architecture Diagram</span>
        <button
          type="button"
          onClick={() => setShowSource((prev) => !prev)}
          className="font-medium text-teal-600 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
        >
          {showSource ? 'Hide source' : 'View source'}
        </button>
      </div>

      {!showSource && svg && !error ? (
        <div
          className="w-full max-w-full overflow-x-auto overscroll-x-contain p-3 sm:p-6 [&_svg]:mx-auto [&_svg]:max-w-full [&_svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="p-4">
          {error && <p className="mb-2 text-xs text-amber-600 dark:text-amber-400">{error}</p>}
          <pre className="overflow-x-auto rounded-lg bg-[#0B1120] p-4 font-mono text-xs leading-relaxed text-slate-200">
            <code>{chart}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
