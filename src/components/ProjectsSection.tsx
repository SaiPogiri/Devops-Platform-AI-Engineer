import { useState } from 'react';
import { ArrowUpRight, Layers } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolioData';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section id="projects" className="border-t border-[#E2E8F0] bg-[#F8F9FB]">
      <div className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8 lg:py-24">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-[#1D4ED8]">Side Projects · Independent Prototypes</p>
          <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            End-to-end free-tier apps built with AI-assisted coding
          </h2>
          <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.65] text-[#475569]">
            Personal prototypes where AI writes the application code (Google AI Studio, GitHub Copilot,
            Google GenAI). My role is the product idea, guidance, integration decisions, DevOps and
            CI/CD setup, security basics, and phone testing.
          </p>
        </div>

        <div className="mt-12 grid items-stretch gap-8 lg:grid-cols-3">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-transform duration-200 hover:-translate-y-0.5"
            >
              <button
                type="button"
                onClick={() => onSelectProject(project)}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-[#EDF1F7] text-left"
                aria-label={`Inspect architecture notes for ${project.title}`}
              >
                {!failedImages[project.id] ? (
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                    }
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EDF1F7] to-[#DBEAFE] p-6 text-center">
                    <Layers className="h-8 w-8 text-[#1D4ED8]" aria-hidden="true" />
                    <span className="font-display text-base font-medium text-[#0F172A]">
                      {project.title}
                    </span>
                  </div>
                )}
              </button>

              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs text-[#64748B]">{project.availability}</p>

                <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#0F172A]">
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="text-left transition-colors duration-150 hover:text-[#1D4ED8]"
                  >
                    {project.title}
                  </button>
                </h3>
                <p className="mt-1 text-sm font-medium text-[#475569]">{project.subtitle}</p>

                <p className="mt-4 text-sm leading-[1.65] text-[#475569]">{project.overview}</p>

                <p className="mt-5 font-mono text-[11px] leading-relaxed text-[#64748B]">
                  {project.stack.slice(0, 5).join(' · ')}
                  {project.stack.length > 5 ? ` · +${project.stack.length - 5} more` : ''}
                </p>

                <div className="mt-auto pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="min-h-[40px] text-sm font-medium text-[#1D4ED8] whitespace-nowrap shrink-0 underline underline-offset-4 decoration-[#1D4ED8]/35 transition-colors hover:decoration-[#1D4ED8]"
                    >
                      Architecture notes
                    </button>

                    <div className="flex items-center gap-4">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1 text-sm font-medium text-[#0F172A] whitespace-nowrap shrink-0 transition-colors hover:text-[#1D4ED8]"
                      >
                        Live
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1 text-sm font-medium text-[#475569] whitespace-nowrap shrink-0 transition-colors hover:text-[#0F172A]"
                        >
                          Code
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
