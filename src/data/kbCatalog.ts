// Dynamically load every real Markdown file in the repository knowledge base via Vite raw imports.
import auditReport from '../../00-REPOSITORY-AUDIT.md?raw';
import contentStatus from '../../CONTENT-STATUS.md?raw';
import sourceIndex from '../../SOURCE-INDEX.md?raw';
import qualityStandard from '../../QUALITY-STANDARD.md?raw';

const kbModules = import.meta.glob('../../interview-preparation/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export type DocStatus = 'Completed' | 'Partially Completed' | 'Needs Verification';

export interface KnowledgeDoc {
  id: string;
  group: string;
  title: string;
  path: string;
  status: DocStatus;
  content: string;
}

function getDoc(relPath: string): string {
  const key = `../../interview-preparation/${relPath}`;
  return kbModules[key] ?? `# Missing Document\n\nCould not load \`${relPath}\`.`;
}

export const KNOWLEDGE_DOCS: KnowledgeDoc[] = [
  // Governance
  {
    id: 'audit',
    group: 'Governance',
    title: '00 — Repository Audit Report',
    path: '00-REPOSITORY-AUDIT.md',
    status: 'Completed',
    content: auditReport,
  },
  {
    id: 'status',
    group: 'Governance',
    title: 'Content Status Tracker',
    path: 'CONTENT-STATUS.md',
    status: 'Completed',
    content: contentStatus,
  },
  {
    id: 'sources',
    group: 'Governance',
    title: 'Official Source Index',
    path: 'SOURCE-INDEX.md',
    status: 'Completed',
    content: sourceIndex,
  },
  {
    id: 'quality',
    group: 'Governance',
    title: 'Quality Standard (20-Part Template)',
    path: 'QUALITY-STANDARD.md',
    status: 'Completed',
    content: qualityStandard,
  },
  {
    id: 'kb-index',
    group: 'Governance',
    title: 'Knowledge Base Master Index',
    path: 'interview-preparation/README.md',
    status: 'Completed',
    content: getDoc('README.md'),
  },

  // 00 - Start Here
  {
    id: 'start-readme',
    group: '00 · Start Here',
    title: 'Start Here Overview',
    path: 'interview-preparation/00-start-here/README.md',
    status: 'Completed',
    content: getDoc('00-start-here/README.md'),
  },
  {
    id: 'resume-map',
    group: '00 · Start Here',
    title: 'Resume-to-Topic Mapping',
    path: 'interview-preparation/00-start-here/Resume-Mapping.md',
    status: 'Needs Verification',
    content: getDoc('00-start-here/Resume-Mapping.md'),
  },
  {
    id: 'gap-analysis',
    group: '00 · Start Here',
    title: 'Skills Gap Analysis',
    path: 'interview-preparation/00-start-here/Skills-Gap-Analysis.md',
    status: 'Completed',
    content: getDoc('00-start-here/Skills-Gap-Analysis.md'),
  },
  {
    id: 'roadmap',
    group: '00 · Start Here',
    title: '7-Phase Learning Roadmap',
    path: 'interview-preparation/00-start-here/Learning-Roadmap.md',
    status: 'Completed',
    content: getDoc('00-start-here/Learning-Roadmap.md'),
  },
  {
    id: 'strategy',
    group: '00 · Start Here',
    title: 'Interview Preparation Strategy',
    path: 'interview-preparation/00-start-here/Interview-Preparation-Strategy.md',
    status: 'Completed',
    content: getDoc('00-start-here/Interview-Preparation-Strategy.md'),
  },
  {
    id: 'priority-matrix',
    group: '00 · Start Here',
    title: 'Technology Priority Matrix',
    path: 'interview-preparation/00-start-here/Technology-Priority-Matrix.md',
    status: 'Completed',
    content: getDoc('00-start-here/Technology-Priority-Matrix.md'),
  },
  {
    id: 'global-market',
    group: '00 · Start Here',
    title: 'Global Job Market Skills (13+ Regions)',
    path: 'interview-preparation/00-start-here/Global-Job-Market-Skills.md',
    status: 'Partially Completed',
    content: getDoc('00-start-here/Global-Job-Market-Skills.md'),
  },
  {
    id: 'progress-tracker',
    group: '00 · Start Here',
    title: 'Progress Tracker',
    path: 'interview-preparation/00-start-here/Progress-Tracker.md',
    status: 'Completed',
    content: getDoc('00-start-here/Progress-Tracker.md'),
  },

  // Flagship Deep Dives
  {
    id: 'aks-troubleshooting',
    group: '04 · Kubernetes & AKS',
    title: 'AKS Architecture & Production Troubleshooting',
    path: 'interview-preparation/04-kubernetes-and-containers/aks-production-troubleshooting.md',
    status: 'Partially Completed',
    content: getDoc('04-kubernetes-and-containers/aks-production-troubleshooting.md'),
  },
  {
    id: 'incident-playbooks',
    group: '16 · Troubleshooting',
    title: 'Production Incident Playbooks (10 Scenarios)',
    path: 'interview-preparation/16-production-troubleshooting/README.md',
    status: 'Completed',
    content: getDoc('16-production-troubleshooting/README.md'),
  },
  {
    id: 'wipro-deep-dive',
    group: '17 · Wipro Project',
    title: 'Healthcare Platform Deep Dive & Pitches',
    path: 'interview-preparation/17-wipro-project-deep-dive/README.md',
    status: 'Needs Verification',
    content: getDoc('17-wipro-project-deep-dive/README.md'),
  },
  {
    id: 'project-spotin',
    group: '18 · Personal Projects',
    title: 'Spotin (AI-Assisted Prototype)',
    path: 'interview-preparation/18-personal-projects/spotin/README.md',
    status: 'Completed',
    content: getDoc('18-personal-projects/spotin/README.md'),
  },
  {
    id: 'project-vochr',
    group: '18 · Personal Projects',
    title: 'Vochr (AI-Assisted Prototype)',
    path: 'interview-preparation/18-personal-projects/vochr/README.md',
    status: 'Completed',
    content: getDoc('18-personal-projects/vochr/README.md'),
  },
  {
    id: 'project-aquav',
    group: '18 · Personal Projects',
    title: 'AquaV (AI-Assisted Prototype)',
    path: 'interview-preparation/18-personal-projects/aquav/README.md',
    status: 'Completed',
    content: getDoc('18-personal-projects/aquav/README.md'),
  },
];

export const DOC_GROUPS = Array.from(new Set(KNOWLEDGE_DOCS.map((doc) => doc.group)));
