import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const KB_DIR = path.join(ROOT, 'interview-preparation');
const OUT_DIR = path.join(ROOT, 'public', 'content');
const OUT_FILES_DIR = path.join(OUT_DIR, 'files');

const MODULE_DEFINITIONS = [
  { id: '00-start-here', name: 'Start Here & Roadmap', category: 'Foundation', difficulty: 'Beginner', folder: '00-start-here', description: 'Audit, resume mapping, skills gap analysis, 7-phase roadmap, strategy, priority matrix, and global market overview.' },
  { id: '01-linux-and-os', name: 'Linux & Operating Systems', category: 'Linux', difficulty: 'Intermediate', folder: '01-linux-and-os', description: 'Linux internals, systemd, performance troubleshooting, Bash, Windows Server, and PowerShell.' },
  { id: '02-networking', name: 'Networking', category: 'Networking', difficulty: 'Intermediate', folder: '02-networking', description: 'TCP/IP, DNS, TLS, CIDR, Azure networking, Application Gateway, WAF, packet analysis, and Kubernetes networking.' },
  { id: '03-azure-cloud', name: 'Azure Cloud', category: 'Azure', difficulty: 'Senior', folder: '03-azure-cloud', description: 'Fundamentals to architect level: Landing Zones, Well-Architected Framework, Private Link, DR, and Cost Management.' },
  { id: '04-kubernetes-and-containers', name: 'Kubernetes & AKS', category: 'Kubernetes and AKS', difficulty: 'Senior', folder: '04-kubernetes-and-containers', description: 'Docker, Kubernetes internals, AKS architecture, Azure CNI Overlay, Workload Identity, GPU node pools, and troubleshooting.' },
  { id: '05-infrastructure-as-code', name: 'Infrastructure as Code', category: 'Terraform', difficulty: 'Senior', folder: '05-infrastructure-as-code', description: 'Terraform state, locking, modules, testing, drift detection, ARM Templates, and Azure Bicep.' },
  { id: '06-cicd-engineering', name: 'CI/CD Engineering', category: 'CI/CD', difficulty: 'Intermediate', folder: '06-cicd-engineering', description: 'Jenkins declarative/scripted pipelines, GitHub Actions, Azure DevOps, build optimization, and supply chain scanning.' },
  { id: '07-gitops-and-argocd', name: 'GitOps & Argo CD', category: 'Argo CD', difficulty: 'Senior', folder: '07-gitops-and-argocd', description: 'Pull-based GitOps, Argo CD architecture, AppProjects, ApplicationSets, drift, rollbacks, Helm, and Kustomize.' },
  { id: '08-devsecops-and-security', name: 'DevSecOps & Cloud Security', category: 'DevSecOps', difficulty: 'Senior', folder: '08-devsecops-and-security', description: 'SAST, DAST, SCA, Trivy, Checkov, SBOM, Zero Trust, HIPAA safeguards, and supply chain signing.' },
  { id: '09-identity-and-access-management', name: 'Identity & Access Management', category: 'IAM', difficulty: 'Senior', folder: '09-identity-and-access-management', description: 'Microsoft Entra ID, Active Directory, Keycloak/RHBK 26, OAuth2/OIDC/PKCE, JWT, and Workload Identity.' },
  { id: '10-api-management-and-microservices', name: 'API Management & Microservices', category: 'API Management', difficulty: 'Senior', folder: '10-api-management-and-microservices', description: 'Azure APIM, JWT validation, rate limiting, resilience patterns, Kafka/KRaft, Redis, and Java 8 to 21 modernization.' },
  { id: '11-sre-and-observability', name: 'SRE & Observability', category: 'SRE', difficulty: 'Senior', folder: '11-sre-and-observability', description: 'SLIs/SLOs, error budgets, burn-rate alerts, OpenTelemetry, Prometheus, Grafana, Azure Monitor, and postmortems.' },
  { id: '12-programming-and-automation', name: 'Programming & Automation', category: 'Programming', difficulty: 'Intermediate', folder: '12-programming-and-automation', description: 'Python, Bash, PowerShell, Groovy, REST API automation, JSON/YAML parsing, and interview coding tasks.' },
  { id: '13-ai-platform-genai-mlops', name: 'AI Platform, GenAI & MLOps', category: 'AI Platform Engineering', difficulty: 'Architect', folder: '13-ai-platform-genai-mlops', description: 'LLMs, RAG, agents, MCP, GPU AKS, Azure AI Foundry vs Bedrock vs Vertex AI, MLflow, and LLMOps.' },
  { id: '14-aws-and-gcp-platforms', name: 'AWS & GCP Platforms', category: 'AWS & GCP', difficulty: 'Senior', folder: '14-aws-and-gcp-platforms', description: 'AWS & GCP core services, AKS vs EKS vs GKE, and Terraform multi-cloud portability.' },
  { id: '15-system-design-and-architecture', name: 'System Design & Architecture', category: 'System Design', difficulty: 'Architect', folder: '15-system-design-and-architecture', description: 'Production AKS platform, multi-region DR, zero-trust cloud, GitOps, observability, and Kafka blueprints.' },
  { id: '16-production-troubleshooting', name: 'Production Troubleshooting', category: 'Production Troubleshooting', difficulty: 'Senior', folder: '16-production-troubleshooting', description: 'Real-world incident playbooks with symptoms, investigation sequences, exact commands, and prevention.' },
  { id: '17-wipro-project-deep-dive', name: 'Wipro Healthcare Deep Dive', category: 'Wipro Project Deep Dive', difficulty: 'Senior', folder: '17-wipro-project-deep-dive', description: 'Elevator pitches, sanitized architecture diagram, migrations, HIPAA security, AI platform, and 4-engineer leadership.' },
  { id: '18-personal-projects', name: 'Personal Projects (AI-Assisted)', category: 'Personal Projects', difficulty: 'Intermediate', folder: '18-personal-projects', description: 'Spotin, Vochr, and AquaV deep dives honestly framed around architecture guidance, CI/CD, security, and testing.' },
  { id: '19-interview-question-bank', name: 'Interview Question Bank', category: 'Interview Practice', difficulty: 'Senior', folder: '19-interview-question-bank', description: 'Standalone Markdown question banks from Fresher to Architect (interactive simulator already live).' },
  { id: '20-global-interview-preparation', name: 'Global Interview Preparation', category: 'Global Interview Preparation', difficulty: 'Intermediate', folder: '20-global-interview-preparation', description: 'Hiring patterns across 13+ countries and official visa portals.' },
  { id: '21-career-growth-and-future-tech', name: 'Career Growth & Future Tech', category: 'Future Technologies', difficulty: 'Architect', folder: '21-career-growth-and-future-tech', description: 'Certifications, Backstage, Crossplane, eBPF/Cilium, Istio, Kyverno, and FinOps.' },
  { id: 'labs', name: 'Practical Hands-On Labs', category: 'Practical Labs', difficulty: 'Intermediate', folder: 'labs', description: 'Reproducible local-first and guarded cloud labs with cost warnings, validation, and cleanup steps.' },
  { id: 'cheat-sheets', name: 'Command Cheat Sheets', category: 'Revision', difficulty: 'Intermediate', folder: 'cheat-sheets', description: 'High-signal kubectl, Azure CLI, Terraform, Argo CD, Linux perf, TLS, Docker, Redis, and Kafka references.' },
  { id: 'glossary', name: 'Engineering Glossary', category: 'Revision', difficulty: 'Beginner', folder: 'glossary', description: 'Plain-English definitions of core DevOps, Cloud, Security, SRE, and AI Platform acronyms.' },
  { id: 'governance', name: 'Repository Audit & Governance', category: 'Governance', difficulty: 'Beginner', folder: '', description: 'Audit report, honest content status tracker, official source index, and 20-part quality standard.' },
];

function walkMarkdown(dir, baseDir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdown(full, baseDir));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(path.relative(baseDir, full).replace(/\\/g, '/'));
    }
  }
  return results.sort();
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function stripMarkdown(md) {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTitle(md, fallback) {
  const match = md.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function extractHeadings(md) {
  const headings = [];
  const lines = md.split('\n');
  let inCode = false;
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const m = line.match(/^(#{2,3})\s+(.+)$/);
    if (m) {
      const text = m[2].replace(/[`*]/g, '').trim();
      headings.push({ level: m[1].length, text, id: slugify(text) });
    }
  }
  return headings;
}

function extractUrls(md) {
  const matches = md.match(/https:\/\/[^\s)>\]"']+/g) || [];
  return Array.from(new Set(matches)).map((u) => u.replace(/[.,;]+$/, ''));
}

function extractCodeCommands(md) {
  const blocks = [];
  const regex = /```(?:bash|sh|shell|hcl|yaml|yml)\n([\s\S]*?)```/g;
  let m;
  while ((m = regex.exec(md)) !== null) {
    blocks.push(m[1].trim().slice(0, 600));
  }
  return blocks.join('\n').slice(0, 1200);
}

function inferDocType(relPath) {
  if (relPath.startsWith('labs/')) return 'lab';
  if (relPath.startsWith('cheat-sheets/')) return 'cheat-sheet';
  if (relPath.startsWith('glossary/')) return 'glossary';
  if (relPath.startsWith('15-system-design')) return 'system-design';
  if (relPath.startsWith('16-production-troubleshooting')) return 'troubleshooting';
  if (relPath.startsWith('17-wipro-project') || relPath.startsWith('18-personal-projects')) return 'project';
  if (relPath.startsWith('00-REPOSITORY-AUDIT') || relPath.startsWith('CONTENT-STATUS') || relPath.startsWith('SOURCE-INDEX') || relPath.startsWith('QUALITY-STANDARD')) return 'governance';
  return 'note';
}

function inferDifficulty(relPath, moduleDef) {
  if (relPath.includes('architecture') || relPath.includes('system-design')) return 'Architect';
  if (relPath.includes('troubleshooting') || relPath.includes('wipro')) return 'Senior';
  return moduleDef.difficulty;
}

function resetDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

resetDir(OUT_FILES_DIR);

const docs = [];
const searchEntries = [];

function processFile(sourceAbsPath, relPath, moduleId, moduleDef) {
  const raw = fs.readFileSync(sourceAbsPath, 'utf-8');
  const id = relPath.replace(/\.md$/, '').replace(/\//g, '__');
  const fileOutName = `${id}.md`;
  fs.writeFileSync(path.join(OUT_FILES_DIR, fileOutName), raw, 'utf-8');

  const title = extractTitle(raw, path.basename(relPath, '.md'));
  const plain = stripMarkdown(raw);
  const words = plain ? plain.split(' ').length : 0;
  const estMinutes = Math.max(2, Math.round(words / 210));
  const headings = extractHeadings(raw);
  const urls = extractUrls(raw);
  const docType = inferDocType(relPath);
  const difficulty = inferDifficulty(relPath, moduleDef);
  const needsVerification = raw.includes('[VERIFY WITH USER]');
  const hasCostWarning = /CLOUD COST WARNING|billable resources/i.test(raw);
  const isLocalFree = /Free \/ Local Only|zero Azure spend|zero cost/i.test(raw);
  const summary = plain.slice(0, 220) + (plain.length > 220 ? '…' : '');
  const codeCommands = extractCodeCommands(raw);

  docs.push({
    id,
    title,
    path: relPath,
    file: `content/files/${fileOutName}`,
    moduleId,
    moduleName: moduleDef.name,
    category: moduleDef.category,
    docType,
    difficulty,
    wordCount: words,
    estMinutes,
    headings,
    urls,
    needsVerification,
    hasCostWarning,
    isLocalFree,
    summary,
  });

  // Add full doc record to search index (keep compact for fast mobile download)
  searchEntries.push({
    id,
    kind: docType,
    title,
    moduleId,
    moduleName: moduleDef.name,
    difficulty,
    headings: headings.map((h) => h.text).join(' · '),
    body: plain.slice(0, 3500),
    commands: codeCommands,
    urls: urls.slice(0, 8),
  });
}

// 1. Root governance markdown files
const rootDocs = ['00-REPOSITORY-AUDIT.md', 'CONTENT-STATUS.md', 'SOURCE-INDEX.md', 'QUALITY-STANDARD.md'];
const govDef = MODULE_DEFINITIONS.find((m) => m.id === 'governance');
for (const file of rootDocs) {
  const full = path.join(ROOT, file);
  if (fs.existsSync(full)) {
    processFile(full, file, 'governance', govDef);
  }
}

// 2. interview-preparation/** markdown files
const kbFiles = walkMarkdown(KB_DIR, KB_DIR);
for (const rel of kbFiles) {
  if (rel === 'README.md') {
    processFile(path.join(KB_DIR, rel), `interview-preparation/${rel}`, 'governance', govDef);
    continue;
  }
  const topFolder = rel.split('/')[0];
  const modDef = MODULE_DEFINITIONS.find((m) => m.folder === topFolder) ?? MODULE_DEFINITIONS[0];
  processFile(path.join(KB_DIR, rel), rel, modDef.id, modDef);
}

const modules = MODULE_DEFINITIONS.map((m) => {
  const modDocs = docs.filter((d) => d.moduleId === m.id);
  const totalMinutes = modDocs.reduce((sum, d) => sum + d.estMinutes, 0);
  return {
    id: m.id,
    name: m.name,
    category: m.category,
    difficulty: m.difficulty,
    description: m.description,
    docCount: modDocs.length,
    estMinutes: totalMinutes,
    status: modDocs.length > 0 ? 'available' : 'planned',
    docIds: modDocs.map((d) => d.id),
  };
});

const manifest = {
  generatedAt: new Date().toISOString(),
  totalDocs: docs.length,
  availableModules: modules.filter((m) => m.docCount > 0).length,
  totalModules: modules.length,
  modules,
  docs,
};

fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf-8');
fs.writeFileSync(path.join(OUT_DIR, 'search-index.json'), JSON.stringify(searchEntries), 'utf-8');

console.log(
  `Indexed ${docs.length} markdown docs across ${manifest.availableModules}/${manifest.totalModules} active modules (${searchEntries.length} search records).`
);
