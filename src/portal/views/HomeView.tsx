import { ArrowRight, Compass, Flame, GraduationCap, PlayCircle, Shield, Wrench, Zap } from 'lucide-react';
import { CAREER_TRACKS, LEARNING_LEVELS, PROGRESSIVE_PROJECTS, QUIZ_BANK } from '../../data/universityCatalog';
import { SIMULATOR_QUESTIONS } from '../../data/interviewQuestions';
import { computeStreak, getTodayKey } from '../storage';
import type { ContentManifest, PortalRoute, UserProgress } from '../types';

interface HomeViewProps {
  manifest: ContentManifest;
  progress: UserProgress;
  onNavigate: (route: PortalRoute, param?: string) => void;
}

export function HomeView({ manifest, progress, onNavigate }: HomeViewProps) {
  const completedCount = manifest.docs.filter((d) => progress.completedDocIds.includes(d.id)).length;
  const overallPct = manifest.totalDocs > 0 ? Math.round((completedCount / manifest.totalDocs) * 100) : 0;
  const streak = computeStreak(progress.studyDates);
  const activeToday = progress.studyDates.includes(getTodayKey());
  const quizCorrect = QUIZ_BANK.filter((q) => progress.quizScores[q.id]?.correct).length;

  const continueDoc =
    manifest.docs.find((d) => d.id === progress.lastActiveDocId) ??
    manifest.docs.find((d) => d.id === 'level-0-it-fundamentals__01-computers-os-and-apps') ??
    manifest.docs[0];

  return (
    <div className="min-w-0 space-y-10">
      {/* Architectural Smoked-Glass Hero */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 lg:p-10">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-300">
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          Open DevOps, Cloud &amp; Production Engineering University
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.1] text-balance">
          From zero IT background to production-ready platform architect.
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Master Linux, Cloud, Kubernetes, Production Troubleshooting, Policy &amp; Governance, real-world
          incident scenarios, and hands-on local labs. Every status below comes directly from the
          authoritative repository manifest.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('courses', 'level-0-it-fundamentals__01-computers-os-and-apps')}
            className="glass-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0"
          >
            <PlayCircle className="h-4 w-4" aria-hidden="true" />
            Start from Zero (Level 0)
          </button>
          <button
            type="button"
            onClick={() => onNavigate('troubleshooting')}
            className="glass-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0"
          >
            <Wrench className="h-4 w-4 text-teal-600 dark:text-teal-300" aria-hidden="true" />
            Troubleshooting University
          </button>
          <button
            type="button"
            onClick={() => onNavigate('policy')}
            className="glass-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0"
          >
            <Shield className="h-4 w-4 text-amber-600 dark:text-amber-300" aria-hidden="true" />
            Policy &amp; Governance
          </button>
          <button
            type="button"
            onClick={() => onNavigate('start')}
            className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 text-sm font-medium text-teal-700 dark:text-teal-300 hover:underline whitespace-nowrap shrink-0"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Choose my path
          </button>
        </div>
      </section>

      {/* Honest Activity Strip */}
      <section className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <div className="glass-panel min-w-0 rounded-2xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Your lesson progress</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">{overallPct}%</p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
            <div className="h-full rounded-full bg-teal-500 dark:bg-teal-300 transition-all" style={{ width: `${overallPct}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {completedCount} / {manifest.totalDocs} read · Goal {progress.dailyGoalMinutes}m/day
          </p>
        </div>

        <div className="glass-panel min-w-0 rounded-2xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Curriculum evidence</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">
            {manifest.qualitySummary.Complete} / {manifest.totalDocs}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Complete · {manifest.qualitySummary.Partial} Partial · {manifest.qualitySummary['Needs Review'] + manifest.qualitySummary['Needs Hands-On Validation']} Review/Val.
          </p>
        </div>

        <div className="glass-panel min-w-0 rounded-2xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Quizzes &amp; scenarios</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">
            {quizCorrect}/{QUIZ_BANK.length}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {SIMULATOR_QUESTIONS.length} simulator scenarios ready
          </p>
        </div>

        <div className="glass-panel min-w-0 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Study streak</span>
            <Flame className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">
            {streak} {streak === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{activeToday ? 'Active today' : 'Open a lesson to start'}</p>
        </div>
      </section>

      {/* Production Engineering Spotlight */}
      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            route: 'troubleshooting' as PortalRoute,
            icon: Wrench,
            kicker: '11-part failure playbooks',
            title: 'Production Troubleshooting University',
            desc: 'Linux, Windows, Docker, Kubernetes/AKS, Terraform, CI/CD, Argo CD, DB/Redis/Kafka, IAM, and Observability outages.',
            cta: 'Open playbooks',
          },
          {
            route: 'policy' as PortalRoute,
            icon: Shield,
            kicker: '17 governance domains',
            title: 'Policy & Governance University',
            desc: 'PSS, ResourceQuota, RBAC, NetworkPolicy, OPA/Gatekeeper, Kyverno, Azure Policy, AWS SCPs, GCP Org Policies, and rollout.',
            cta: 'Open policy curriculum',
          },
          {
            route: 'scenarios' as PortalRoute,
            icon: Zap,
            kicker: '12 incident simulations',
            title: 'Production Engineering Scenarios',
            desc: 'Decision-driven outage walkthroughs: memory leaks, expired TLS, AKS cost spikes, compromised images, and Kafka lag.',
            cta: 'Explore scenarios',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.route}
              type="button"
              onClick={() => onNavigate(card.route)}
              className="glass-panel group flex min-w-0 flex-col rounded-2xl p-5 sm:p-6 text-left transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{card.kicker}</span>
                <Icon className="h-4 w-4 text-teal-600 dark:text-teal-300 shrink-0" aria-hidden="true" />
              </div>
              <h2 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                {card.title}
              </h2>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {card.desc}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-300">
                {card.cta}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </section>

      {/* Recommended Next + Level 0-6 Snapshot */}
      <section className="grid min-w-0 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-5">
          {continueDoc && (
            <div className="glass-panel rounded-2xl p-5 sm:p-6">
              <p className="text-xs font-medium text-teal-700 dark:text-teal-300">Recommended Next Lesson</p>
              <h2 className="mt-2 font-display text-xl font-semibold text-slate-900 dark:text-white">
                {continueDoc.title}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {continueDoc.level ?? 'L0'} · {continueDoc.moduleName} · {continueDoc.estMinutes} min · {continueDoc.qualityStatus}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                {continueDoc.summary}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('courses', continueDoc.id)}
                className="glass-btn mt-5 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium"
              >
                Open lesson
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Progressive Projects</h2>
              <button type="button" onClick={() => onNavigate('projects')} className="text-xs text-teal-700 dark:text-teal-300 hover:underline">
                All projects
              </button>
            </div>
            <div className="divide-y divide-slate-900/10 dark:divide-white/[0.08]">
              {PROGRESSIVE_PROJECTS.map((p) => (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => onNavigate('courses', p.linkedDocId)}
                  className="flex w-full items-start justify-between gap-3 py-2.5 text-left"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-teal-700 dark:text-teal-300">{p.tier}</p>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{p.title}</p>
                  </div>
                  <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-panel min-w-0 rounded-2xl p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Structured Learning Journey (Level 0 → Level 6)
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-medium text-teal-700 dark:text-teal-300 hover:underline"
            >
              Open full roadmap
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-900/10 dark:divide-white/[0.08]">
            {LEARNING_LEVELS.map((lvl) => {
              const levelDocs = manifest.docs.filter((d) => d.level === lvl.id);
              const doneInLvl = levelDocs.filter((d) => progress.completedDocIds.includes(d.id)).length;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onNavigate('courses', lvl.recommendedDocId)}
                  className="flex w-full items-center justify-between gap-4 py-3 text-left group"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                      {lvl.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                      {lvl.audience} · {lvl.focus.slice(0, 3).join(' · ')}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {doneInLvl}/{levelDocs.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Career Paths */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">Guided Career Paths</h2>
          <button type="button" onClick={() => onNavigate('resources')} className="text-xs text-teal-700 dark:text-teal-300 hover:underline">
            Global markets &amp; open-source library
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CAREER_TRACKS.map((track) => (
            <button
              key={track.id}
              type="button"
              onClick={() => onNavigate('courses', track.startDocId)}
              className="glass-panel flex min-w-0 flex-col rounded-2xl p-5 text-left transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono">{track.targetLevel} Target</span>
                <span>{track.certHint}</span>
              </div>
              <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-white">{track.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 flex-1">{track.summary}</p>
              <p className="mt-3 font-mono text-[11px] text-teal-700 dark:text-teal-300">{track.coreSkills.join(' · ')}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
