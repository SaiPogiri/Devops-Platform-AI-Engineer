import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { LearnerTrack, PortalRoute } from '../types';

interface StartLearningViewProps {
  activeTrack: LearnerTrack;
  onSelectTrack: (track: LearnerTrack) => void;
  onNavigate: (route: PortalRoute, param?: string) => void;
}

const TRACKS: {
  id: LearnerTrack;
  title: string;
  who: string;
  summary: string;
  steps: { label: string; docId: string }[];
}[] = [
  {
    id: 'beginner',
    title: 'Complete Beginner (Level 0 → Level 2)',
    who: 'Zero IT or coding background',
    summary: 'Start calmly from what a computer, server, API, and cloud actually are — zero unexplained jargon.',
    steps: [
      { label: '0.1 Computers, OS & Applications', docId: 'level-0-it-fundamentals__01-computers-os-and-apps' },
      { label: '0.2 Servers, APIs & Databases', docId: 'level-0-it-fundamentals__02-servers-internet-apis-databases' },
      { label: '0.3 VMs, Cloud & SDLC', docId: 'level-0-it-fundamentals__03-vms-cloud-and-sdlc' },
      { label: '1.1 Git & GitHub from Zero', docId: 'level-1-foundations__01-git-and-github-from-zero' },
      { label: '1.2 Networking: DNS, HTTP, TCP & SSH', docId: 'level-1-foundations__02-networking-dns-http-tcp-ssh' },
      { label: '2.1 Docker from Zero to Production', docId: '04-kubernetes-and-containers__docker-from-zero-to-production' },
    ],
  },
  {
    id: 'switcher',
    title: 'Junior / Career Switcher (Level 1 → Level 3)',
    who: 'Basic IT, dev, QA, or support experience',
    summary: 'Sharpen Linux, scripting, containers, CI/CD, Terraform, and Kubernetes hands-on skills fast.',
    steps: [
      { label: 'Linux & Windows Triage (USE Method)', docId: '01-linux-and-os__README' },
      { label: 'Bash, PowerShell & Python Scripts', docId: '12-programming-and-automation__README' },
      { label: 'Docker Multi-Stage & Security', docId: '04-kubernetes-and-containers__docker-from-zero-to-production' },
      { label: 'Jenkins & GitHub Actions CI/CD', docId: '06-cicd-engineering__README' },
      { label: 'Terraform AKS Production Pack', docId: '05-infrastructure-as-code__README' },
      { label: 'Argo CD GitOps Scaling', docId: '07-gitops-and-argocd__README' },
    ],
  },
  {
    id: 'experienced',
    title: "Experienced Engineer (Sai's Senior Track)",
    who: '3–6+ yrs Azure / AKS / DevOps / Platform',
    summary:
      'Optional personalized track mapped to Sai’s resume strengths (Azure, AKS, Terraform, DevSecOps, APIM, AI Foundry) while closing senior architecture & global interview gaps.',
    steps: [
      { label: 'Skills Gap & Priority Matrix', docId: '00-start-here__Skills-Gap-Analysis' },
      { label: 'DevSecOps Supply Chain (Trivy/SBOM/Cosign/Kyverno)', docId: '08-devsecops-and-security__README' },
      { label: 'Azure APIM AI Gateway XML Policy', docId: '10-api-management-and-microservices__README' },
      { label: 'HIPAA AI Platform Architecture Blueprint', docId: '15-system-design-and-architecture__hipaa-ai-platform-azure' },
      { label: '60-Second Wipro War Story Flashcards', docId: '17-wipro-project-deep-dive__war-story-flashcards' },
      { label: 'Production Troubleshooting Playbooks', docId: '16-production-troubleshooting__README' },
    ],
  },
];

export function StartLearningView({ activeTrack, onSelectTrack, onNavigate }: StartLearningViewProps) {
  return (
    <div className="min-w-0 space-y-8">
      <div className="border-b border-slate-900/10 dark:border-white/[0.08] pb-6">
        <p className="text-xs font-medium text-teal-600 dark:text-teal-400">Start Learning</p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Where should you begin?
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Choose the track that matches your current experience. You can switch tracks anytime — your
          progress is saved locally across all courses.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {TRACKS.map((track) => {
          const selected = activeTrack === track.id;
          return (
            <div
              key={track.id}
              className={`flex min-w-0 flex-col rounded-xl border p-5 sm:p-6 transition-colors ${
                selected
                  ? 'border-teal-500 bg-teal-500/5 dark:bg-teal-500/10'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-teal-600 dark:text-teal-400">{track.who}</span>
                {selected && <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0" aria-hidden="true" />}
              </div>
              <h2 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
                {track.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{track.summary}</p>

              <ul className="mt-5 flex-1 space-y-2 border-t border-slate-900/10 dark:border-white/[0.08] pt-4">
                {track.steps.map((step) => (
                  <li key={step.docId}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTrack(track.id);
                        onNavigate('courses', step.docId);
                      }}
                      className="flex w-full items-center justify-between gap-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:text-teal-500"
                    >
                      <span>{step.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => {
                  onSelectTrack(track.id);
                  onNavigate('courses', track.steps[0].docId);
                }}
                className="mt-5 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg glass-btn-primary px-4 py-2 text-xs font-medium "
              >
                Start this track
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
