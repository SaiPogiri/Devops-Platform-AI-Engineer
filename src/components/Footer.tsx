import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

export function Footer() {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const handleCopy = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((current) => (current === field ? null : current));
      }, 2000);
    } catch {
      // Fallback: leave clickable mailto/tel links active if clipboard API is restricted.
    }
  };

  return (
    <footer id="contact" className="border-t border-[#E2E8F0] bg-[#0F172A] text-white">
      <div className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#93C5FD]">Contact</p>
            <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Open to DevOps, Platform Engineering &amp; AI Infrastructure conversations
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#CBD5E1]">
              Based in {PROFILE.location} (working in {PROFILE.workBase}). Reach out directly via
              email, phone, or LinkedIn.
            </p>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-3">
              <a
                href={`mailto:${PROFILE.email}`}
                className="truncate text-sm font-medium text-white hover:text-[#93C5FD] transition-colors"
              >
                {PROFILE.email}
              </a>
              <button
                type="button"
                onClick={() => handleCopy(PROFILE.email, 'email')}
                className="inline-flex min-h-[36px] items-center gap-1.5 px-2.5 text-xs font-medium text-[#CBD5E1] whitespace-nowrap shrink-0 transition-colors hover:text-white"
              >
                {copiedField === 'email' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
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

            <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-3">
              <a
                href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                className="font-mono text-sm text-white tabular-nums hover:text-[#93C5FD] transition-colors"
              >
                {PROFILE.phone}
              </a>
              <button
                type="button"
                onClick={() => handleCopy(PROFILE.phone, 'phone')}
                className="inline-flex min-h-[36px] items-center gap-1.5 px-2.5 text-xs font-medium text-[#CBD5E1] whitespace-nowrap shrink-0 transition-colors hover:text-white"
              >
                {copiedField === 'phone' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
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

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm">
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-white hover:text-[#93C5FD] transition-colors"
              >
                LinkedIn
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={PROFILE.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-white hover:text-[#93C5FD] transition-colors"
              >
                GitHub Portfolio
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#94A3B8] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {PROFILE.fullName}</p>
          <p>{PROFILE.roleHeadline}</p>
        </div>
      </div>
    </footer>
  );
}
