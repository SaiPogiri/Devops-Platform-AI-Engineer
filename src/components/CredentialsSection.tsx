import { CERTIFICATIONS, EDUCATION, LANGUAGES } from '../data/portfolioData';

export function CredentialsSection() {
  return (
    <section id="credentials" className="border-t border-[#E2E8F0] bg-[#F8F9FB]">
      <div className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8 lg:py-24">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#1D4ED8]">Certifications &amp; Recognition</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0F172A]">
              Verified credentials and awards
            </h2>

            <ul className="mt-8 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
              {CERTIFICATIONS.map((cert) => (
                <li
                  key={cert.title}
                  className="flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-baseline sm:gap-6"
                >
                  <div>
                    <p className="text-[15px] font-semibold text-[#0F172A]">{cert.title}</p>
                    <p className="mt-1 text-sm text-[#64748B]">{cert.issuer}</p>
                  </div>
                  <span className="font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap shrink-0">
                    {cert.year}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-12 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#1D4ED8]">Education</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A]">
                Academic background
              </h2>
              <div className="mt-6 border-y border-[#E2E8F0] py-6">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="text-base font-semibold text-[#0F172A]">{EDUCATION.degree}</p>
                  <span className="font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap shrink-0">
                    {EDUCATION.year}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#475569]">{EDUCATION.institution}</p>
                <p className="mt-1 text-sm text-[#64748B]">
                  <span>{EDUCATION.location}</span>
                  <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">{EDUCATION.score}</span>
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#1D4ED8]">Languages</p>
              <dl className="mt-4 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                {LANGUAGES.map((lang) => (
                  <div key={lang.name} className="flex items-center justify-between py-3.5 text-sm">
                    <dt className="font-medium text-[#0F172A]">{lang.name}</dt>
                    <dd className="text-[#64748B]">{lang.proficiency}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
