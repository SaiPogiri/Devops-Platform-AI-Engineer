import { useEffect, useState } from 'react';
import { ArrowUpRight, Layers, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 sm:p-6 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white/95 px-6 py-4 backdrop-blur-sm">
          <div className="min-w-0">
            <p className="truncate text-xs text-[#64748B]">{project.availability}</p>
            <h3
              id="project-modal-title"
              className="truncate text-xl font-semibold text-[#0F172A]"
            >
              {project.title} — {project.subtitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] text-[#475569] transition-colors hover:bg-[#F1F4F8] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="aspect-[16/9] w-full overflow-hidden bg-[#EDF1F7]">
          {!imgFailed ? (
            <img
              src={project.image}
              alt={project.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#EDF1F7] to-[#DBEAFE]">
              <Layers className="h-10 w-10 text-[#1D4ED8]" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="space-y-8 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-[#E2E8F0] pb-6 text-sm">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#1D4ED8] hover:underline hover:underline-offset-4"
            >
              {project.liveLabel}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            {project.githubUrl && project.githubLabel ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] hover:text-[#1D4ED8]"
              >
                GitHub: {project.githubLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <span className="text-[#64748B]">{project.repoVisibility}</span>
            )}
            {project.extraNote && (
              <span className="font-mono text-xs text-[#64748B]">{project.extraNote}</span>
            )}
          </div>

          <div>
            <p className="text-[15px] leading-[1.7] text-[#334155]">{project.overview}</p>
            <p className="mt-3 text-sm text-[#64748B]">
              <span className="font-medium text-[#0F172A]">My role: </span>
              {project.roleNote}
            </p>
          </div>

          <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {project.highlights.map((item) => (
              <div key={item.heading} className="py-5">
                <h4 className="font-display text-base font-semibold text-[#0F172A]">
                  {item.heading}
                </h4>
                <p className="mt-2 text-sm leading-[1.7] text-[#475569]">{item.detail}</p>
              </div>
            ))}
          </div>

          <div>
            <h4 className="text-xs font-medium text-[#64748B]">Full Technology Stack</h4>
            <p className="mt-2 font-mono text-xs leading-[1.9] text-[#0F172A]">
              {project.stack.join(' · ')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
