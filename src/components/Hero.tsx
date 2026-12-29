import { useState } from 'react';
import { ArrowDownRight, Download, Layers } from 'lucide-react';
import { METRICS, PROFILE, RESUME_PDF_PATH } from '../data/portfolioData';

export function Hero() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="top" className="mx-auto max-w-[1200px] px-6 pt-12 pb-16 lg:px-8 lg:pt-16 lg:pb-20">
      <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-sm font-medium text-[#475569]">
              <span>{PROFILE.location}</span>
              <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                ·
              </span>
              <span>Wipro Limited</span>
              <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                ·
              </span>
              <span>Azure Cloud &amp; AKS</span>
            </p>

            <h1 className="mt-5 text-balance text-[clamp(2.25rem,4.1vw,3.55rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#0F172A]">
              {PROFILE.fullName}
            </h1>

            <p className="mt-4 font-display text-lg font-medium text-[#1D4ED8] sm:text-xl">
              {PROFILE.roleHeadline}
            </p>

            <p className="mt-6 max-w-[65ch] text-[15px] leading-[1.7] text-[#475569] sm:text-base">
              {PROFILE.summary}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-5 pt-2">
            <a
              href="#projects"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#0F172A] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#1D4ED8]"
            >
              View Side Projects
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={RESUME_PDF_PATH}
              download="Sai_Pogiri_DevOps_Resume.pdf"
              className="inline-flex min-h-[44px] items-center gap-2 px-1 py-2 text-sm font-medium text-[#0F172A] whitespace-nowrap shrink-0 underline underline-offset-8 decoration-[#CBD5E1] transition-colors duration-150 hover:text-[#1D4ED8] hover:decoration-[#1D4ED8]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Resume PDF
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#EDF1F7]">
            {!imgFailed ? (
              <img
                src={PROFILE.heroImage}
                alt="Modular brushed aluminum and frosted glass structural fins symbolizing cloud infrastructure architecture"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover object-center lg:h-full"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#EDF1F7] via-[#E2E8F0] to-[#DBEAFE] p-8 text-center">
                <Layers className="h-10 w-10 text-[#1D4ED8]" aria-hidden="true" />
                <p className="font-display text-base font-medium text-[#0F172A]">
                  Azure Cloud &amp; Kubernetes Architecture
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-[#E2E8F0] py-7 lg:mt-16 lg:grid-cols-4">
        {METRICS.map((metric) => (
          <div key={metric.label} className="flex flex-col">
            <dt className="order-2 mt-1.5 text-sm font-medium text-[#0F172A]">
              {metric.label}
            </dt>
            <dd className="order-1 font-mono text-2xl font-medium tracking-tight text-[#0F172A] tabular-nums sm:text-[1.75rem]">
              {metric.value}
            </dd>
            <span className="order-3 mt-1 text-xs leading-relaxed text-[#64748B]">
              {metric.context}
            </span>
          </div>
        ))}
      </dl>
    </section>
  );
}
