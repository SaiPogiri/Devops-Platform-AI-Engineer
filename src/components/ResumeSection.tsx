import { useState } from 'react';
import { ArrowUpRight, Download, Eye, EyeOff, FileText } from 'lucide-react';
import { RESUME_PDF_PATH } from '../data/portfolioData';

export function ResumeSection() {
  const [showInlinePreview, setShowInlinePreview] = useState(true);

  return (
    <section id="resume" className="border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#1D4ED8]">Resume Document</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0F172A]">
              Full 2-page PDF resume
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              View the formatted PDF inline below or download a local copy directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowInlinePreview((prev) => !prev)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F1F4F8]"
            >
              {showInlinePreview ? (
                <>
                  <EyeOff className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                  Hide Preview
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                  Show Preview
                </>
              )}
            </button>
            <a
              href={RESUME_PDF_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F1F4F8]"
            >
              Open PDF
              <ArrowUpRight className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
            </a>
            <a
              href={RESUME_PDF_PATH}
              download="Sai_Pogiri_DevOps_Resume.pdf"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1E40AF]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download PDF
            </a>
          </div>
        </div>

        {showInlinePreview && (
          <div className="mt-8 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F1F4F8]">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8F9FB] px-4 py-2.5 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-2 font-mono">
                <FileText className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                Sai_Pogiri_DevOps_Resume.pdf
              </span>
              <span>2 pages · Letter format</span>
            </div>
            <object
              data={RESUME_PDF_PATH}
              type="application/pdf"
              className="h-[720px] w-full bg-[#EDF1F7]"
              aria-label="Embedded resume PDF for Pogiri Sai Venkata Narasimha Rao"
            >
              <div className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
                <FileText className="h-10 w-10 text-[#1D4ED8]" aria-hidden="true" />
                <p className="max-w-md text-sm text-[#475569]">
                  Inline PDF rendering is unavailable in this browser view. Use the buttons below to
                  open or download the resume directly.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={RESUME_PDF_PATH}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#0F172A] px-4 py-2 text-sm font-medium text-white"
                  >
                    Open PDF
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href={RESUME_PDF_PATH}
                    download="Sai_Pogiri_DevOps_Resume.pdf"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0F172A]"
                  >
                    Download PDF
                  </a>
                </div>
              </div>
            </object>
          </div>
        )}
      </div>
    </section>
  );
}
