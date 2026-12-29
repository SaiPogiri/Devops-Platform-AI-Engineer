import { BookOpen, ExternalLink, Globe, ShieldCheck } from 'lucide-react';
import { GLOBAL_MARKETS, OFFICIAL_PORTALS, OPEN_SOURCE_LIBRARY } from '../../data/universityCatalog';
import type { PortalRoute } from '../types';

interface ResourcesViewProps {
  onNavigate: (route: PortalRoute, param?: string) => void;
}

export function ResourcesView({ onNavigate }: ResourcesViewProps) {
  return (
    <div className="min-w-0 space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">Curated Resources &amp; Provenance</p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Open-source library, official docs &amp; global careers
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
          Every external repository is audited for license compliance. We link and attribute responsibly
          instead of blindly copying copyrighted material.
        </p>
      </div>

      {/* Quick internal references */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Command Cheat Sheets', docId: 'cheat-sheets__README' },
          { label: 'Plain-English Glossary', docId: 'glossary__README' },
          { label: 'Open-Source Audit Doc', docId: 'OPEN-SOURCE-RESOURCES' },
          { label: 'Third-Party Licenses', docId: 'THIRD-PARTY-LICENSES' },
        ].map((item) => (
          <button
            key={item.docId}
            type="button"
            onClick={() => onNavigate('courses', item.docId)}
            className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 px-4 py-3 text-left text-xs font-medium text-slate-900 dark:text-white hover:border-sky-500/50"
          >
            <span className="inline-flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-sky-500 shrink-0" aria-hidden="true" />
              {item.label}
            </span>
          </button>
        ))}
      </div>

      {/* Audited Open-Source GitHub Repositories */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Audited Open-Source Repositories (License-Aware)
          </h2>
        </div>

        <div className="w-full max-w-full overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 pr-4 font-semibold">Repository</th>
                <th className="py-2.5 pr-4 font-semibold">Topics</th>
                <th className="py-2.5 pr-4 font-semibold">License Status</th>
                <th className="py-2.5 font-semibold">Reuse Policy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {OPEN_SOURCE_LIBRARY.map((repo) => (
                <tr key={repo.url}>
                  <td className="py-3 pr-4">
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono font-medium text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      {repo.name}
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  </td>
                  <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{repo.topics}</td>
                  <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">{repo.license}</td>
                  <td className="py-3 text-slate-700 dark:text-slate-300">{repo.policy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Official Portals */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Official Vendor &amp; CNCF Learning Portals
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {OFFICIAL_PORTALS.map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 px-4 py-3 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-sky-500/50"
            >
              <span>{portal.name}</span>
              <ExternalLink className="h-3.5 w-3.5 text-sky-500 shrink-0" aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>

      {/* Global Markets */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-sky-500 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Global Career Markets &amp; Official Immigration Portals
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GLOBAL_MARKETS.map((m) => (
            <div
              key={m.country}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">{m.country}</h3>
                <a
                  href={m.visaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline"
                >
                  Official visa portal
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{m.roleFocus}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
