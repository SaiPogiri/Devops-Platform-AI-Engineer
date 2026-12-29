import { useState } from 'react';
import { SKILL_DOMAINS } from '../data/portfolioData';

export function SkillsSection() {
  const [selectedId, setSelectedId] = useState<string>('all');

  const visibleDomains =
    selectedId === 'all'
      ? SKILL_DOMAINS
      : SKILL_DOMAINS.filter((domain) => domain.id === selectedId);

  return (
    <section id="skills" className="border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#1D4ED8]">Core Skills</p>
            <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              Production stack across cloud, security, and AI platforms
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter core skills by domain"
            className="flex flex-wrap gap-1 rounded-lg bg-[#F1F4F8] p-1 self-start lg:max-w-xl lg:justify-end"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedId === 'all'}
              onClick={() => setSelectedId('all')}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedId === 'all'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              All Domains
            </button>
            {SKILL_DOMAINS.map((domain) => {
              const selected = selectedId === domain.id;
              return (
                <button
                  key={domain.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedId(domain.id)}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {domain.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
          {visibleDomains.map((domain) => (
            <div key={domain.id} className="grid gap-5 py-7 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-4">
                <h3 className="text-lg font-semibold text-[#0F172A]">{domain.label}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">{domain.summary}</p>
              </div>
              <div className="flex items-center lg:col-span-8">
                <p className="text-[15px] leading-[1.9] text-[#0F172A]">
                  {domain.items.map((item, idx) => (
                    <span key={item}>
                      <span>{item}</span>
                      {idx < domain.items.length - 1 && (
                        <span className="mx-2.5 text-[#CBD5E1]" aria-hidden="true">
                          /
                        </span>
                      )}
                    </span>
                  ))}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
