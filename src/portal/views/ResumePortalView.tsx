import { ArrowUpRight, Download, FileText } from 'lucide-react';
import { getAssetUrl } from '../contentLoader';
import { CERTIFICATIONS, EDUCATION, EXPERIENCE, LANGUAGES, PROFILE } from '../../data/portfolioData';

export function ResumePortalView() {
  const pdfUrl = getAssetUrl('assets/aistudio/Sai_Pogiri_DevOps_Resume_31e6089a.pdf');

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">My Resume</p>
          <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {PROFILE.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {PROFILE.roleHeadline} · Primary source of truth for interview claims
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100"
          >
            Open PDF
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={pdfUrl}
            download="Sai_Pogiri_DevOps_Resume.pdf"
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-500"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download PDF
          </a>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Experience Summary
            </h2>
            <p className="mt-2 text-sm font-medium text-sky-600 dark:text-sky-400">
              {EXPERIENCE.company} · {EXPERIENCE.tenure}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{EXPERIENCE.client}</p>
            <ul className="mt-4 space-y-2 text-xs text-slate-700 dark:text-slate-300">
              {EXPERIENCE.roles.map((r) => (
                <li key={r.title} className="flex justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 last:border-b-0">
                  <span className="font-medium">{r.title}</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">{r.period}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Certifications &amp; Awards
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs">
              {CERTIFICATIONS.map((c) => (
                <li key={c.title} className="border-b border-slate-200 dark:border-slate-800 pb-2.5 last:border-b-0">
                  <p className="font-medium text-slate-900 dark:text-white">{c.title}</p>
                  <p className="mt-0.5 text-slate-500 dark:text-slate-400">{c.issuer} · {c.year}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 text-xs space-y-3">
            <div>
              <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">Education</p>
              <p className="mt-1 text-slate-700 dark:text-slate-300">{EDUCATION.degree} ({EDUCATION.score}), {EDUCATION.year}</p>
              <p className="text-slate-500 dark:text-slate-400">{EDUCATION.institution}</p>
            </div>
            <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
              <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">Languages</p>
              <p className="mt-1 text-slate-600 dark:text-slate-300">
                {LANGUAGES.map((l) => `${l.name} (${l.proficiency})`).join(' · ')}
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <FileText className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
              Sai_Pogiri_DevOps_Resume.pdf
            </span>
            <span>2 pages</span>
          </div>
          <object
            data={pdfUrl}
            type="application/pdf"
            className="h-[680px] w-full bg-slate-100 dark:bg-slate-950"
            aria-label="Embedded resume PDF"
          >
            <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Inline preview unavailable — use Open PDF or Download PDF above.
            </div>
          </object>
        </div>
      </div>
    </div>
  );
}
