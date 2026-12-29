import { useState } from 'react';
import { EXPERIENCE, type ExperienceTrackId } from '../data/portfolioData';

const TRACK_TABS: { id: ExperienceTrackId; label: string }[] = [
  { id: 'all', label: 'All Tracks' },
  { id: 'platform', label: 'Cloud & AKS' },
  { id: 'cicd', label: 'CI/CD & SRE' },
  { id: 'ai-leadership', label: 'AI & Leadership' },
];

export function ExperienceSection() {
  const [activeTrack, setActiveTrack] = useState<ExperienceTrackId>('all');

  const visibleTracks =
    activeTrack === 'all'
      ? EXPERIENCE.tracks
      : EXPERIENCE.tracks.filter((track) => track.id === activeTrack);

  return (
    <section id="experience" className="border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#1D4ED8]">Professional Experience</p>
            <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              {EXPERIENCE.company}
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              <span>{EXPERIENCE.location}</span>
              <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">{EXPERIENCE.tenure}</span>
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter experience by track"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F4F8] p-1 self-start lg:self-auto"
          >
            {TRACK_TABS.map((tab) => {
              const selected = activeTrack === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTrack(tab.id)}
                  className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    selected
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid gap-4 border-y border-[#E2E8F0] py-6 sm:grid-cols-2 lg:grid-cols-3">
          {EXPERIENCE.roles.map((role) => (
            <div key={role.title}>
              <p className="font-display text-base font-semibold text-[#0F172A]">{role.title}</p>
              <p className="mt-1 font-mono text-xs text-[#64748B] tabular-nums">{role.period}</p>
            </div>
          ))}
          <div className="sm:col-span-2 lg:col-span-1">
            <p className="text-sm font-medium text-[#0F172A]">{EXPERIENCE.client}</p>
            <p className="mt-1 text-xs text-[#64748B]">{EXPERIENCE.compliance}</p>
          </div>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {visibleTracks.map((track) => (
            <article key={track.id} className="grid gap-6 py-10 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-4">
                <h3 className="text-xl font-semibold leading-snug text-[#0F172A]">
                  <span className="font-mono text-sm font-medium text-[#1D4ED8] tabular-nums mr-2.5">
                    {track.index}.
                  </span>
                  {track.title}
                </h3>
              </div>

              <ul className="space-y-4 lg:col-span-8">
                {track.bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="grid grid-cols-[18px_1fr] gap-3 text-[15px] leading-[1.65] text-[#334155]"
                  >
                    <span className="mt-[10px] h-1 w-2.5 bg-[#CBD5E1]" aria-hidden="true" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
