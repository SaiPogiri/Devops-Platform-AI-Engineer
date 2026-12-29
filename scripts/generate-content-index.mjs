import fs from 'node:fs';
import path from 'node:path';
import { build as esbuild } from 'esbuild';

const ROOT = process.cwd();
const KB_DIR = path.join(ROOT, 'interview-preparation');
const OUT_DIR = path.join(ROOT, 'public', 'content');
const OUT_FILES_DIR = path.join(OUT_DIR, 'files');
const STUDY_DIR = path.join(ROOT, 'study-notes');

const MODULE_PREREQUISITES = {
  'level-0-it-fundamentals': [],
  'level-1-foundations': ['level-0-it-fundamentals'],
  '00-start-here': [],
  '01-linux-and-os': ['level-0-it-fundamentals'],
  '02-networking': ['level-1-foundations'],
  '03-azure-cloud': ['level-1-foundations', '02-networking'],
  '04-kubernetes-and-containers': ['01-linux-and-os', '02-networking'],
  '05-infrastructure-as-code': ['level-1-foundations', '03-azure-cloud'],
  '06-cicd-engineering': ['level-1-foundations', '04-kubernetes-and-containers'],
  '07-gitops-and-argocd': ['04-kubernetes-and-containers', '06-cicd-engineering'],
  '08-devsecops-and-security': ['04-kubernetes-and-containers', '06-cicd-engineering'],
  '09-identity-and-access-management': ['02-networking', '03-azure-cloud'],
  '10-api-management-and-microservices': ['04-kubernetes-and-containers', '09-identity-and-access-management'],
  '11-sre-and-observability': ['01-linux-and-os', '04-kubernetes-and-containers'],
  '12-programming-and-automation': ['level-1-foundations', '01-linux-and-os'],
  '13-ai-platform-genai-mlops': ['04-kubernetes-and-containers', '10-api-management-and-microservices'],
  '14-aws-and-gcp-platforms': ['03-azure-cloud', '05-infrastructure-as-code'],
  '15-system-design-and-architecture': ['03-azure-cloud', '04-kubernetes-and-containers', '08-devsecops-and-security'],
  '16-production-troubleshooting': ['01-linux-and-os', '04-kubernetes-and-containers', '11-sre-and-observability'],
  '22-production-troubleshooting-university': ['01-linux-and-os', '02-networking', '04-kubernetes-and-containers', '11-sre-and-observability'],
  '23-policy-and-governance-university': ['04-kubernetes-and-containers', '05-infrastructure-as-code', '08-devsecops-and-security'],
  '24-production-engineering-scenarios': ['22-production-troubleshooting-university', '23-policy-and-governance-university'],
  '17-wipro-project-deep-dive': ['03-azure-cloud', '04-kubernetes-and-containers', '07-gitops-and-argocd'],
  '18-personal-projects': ['level-1-foundations', '06-cicd-engineering'],
  '19-interview-question-bank': ['04-kubernetes-and-containers', '05-infrastructure-as-code'],
  '20-global-interview-preparation': ['00-start-here'],
  '21-career-growth-and-future-tech': ['15-system-design-and-architecture'],
  labs: ['level-1-foundations'],
  'cheat-sheets': [],
  glossary: [],
  governance: [],
};

const MODULE_LINKED_LABS = {
  '04-kubernetes-and-containers': ['labs/01-aks-local-troubleshooting-lab.md', 'labs/04-k8s-failure-injection-and-debug-lab.md', 'labs/08-k8s-rbac-quota-limitrange-networkpolicy-lab.md'],
  '05-infrastructure-as-code': ['labs/02-terraform-azure-aks-module-lab.md', 'labs/06-local-terraform-opa-policy-lab.md'],
  '11-sre-and-observability': ['labs/03-otel-prometheus-grafana-local-lab.md'],
  '22-production-troubleshooting-university': ['labs/04-k8s-failure-injection-and-debug-lab.md', 'labs/07-docker-postgres-redis-troubleshooting-lab.md', 'labs/03-otel-prometheus-grafana-local-lab.md'],
  '23-policy-and-governance-university': ['labs/05-kyverno-and-opa-policy-lab.md', 'labs/06-local-terraform-opa-policy-lab.md', 'labs/08-k8s-rbac-quota-limitrange-networkpolicy-lab.md', 'labs/09-opa-gatekeeper-and-rego-testing-lab.md'],
  '24-production-engineering-scenarios': ['labs/04-k8s-failure-injection-and-debug-lab.md', 'labs/05-kyverno-and-opa-policy-lab.md', 'labs/07-docker-postgres-redis-troubleshooting-lab.md'],
  labs: ['labs/01-aks-local-troubleshooting-lab.md', 'labs/02-terraform-azure-aks-module-lab.md', 'labs/03-otel-prometheus-grafana-local-lab.md', 'labs/04-k8s-failure-injection-and-debug-lab.md', 'labs/05-kyverno-and-opa-policy-lab.md', 'labs/06-local-terraform-opa-policy-lab.md', 'labs/07-docker-postgres-redis-troubleshooting-lab.md', 'labs/08-k8s-rbac-quota-limitrange-networkpolicy-lab.md', 'labs/09-opa-gatekeeper-and-rego-testing-lab.md'],
};

const MODULE_DEFINITIONS = [
  { id: 'level-0-it-fundamentals', level: 'L0', name: 'Computer & IT Fundamentals', category: 'IT Fundamentals', difficulty: 'Beginner', folder: 'level-0-it-fundamentals', description: 'Zero-background introduction to hardware, OS, servers, APIs, databases, virtual machines, cloud computing, and SDLC.' },
  { id: 'level-1-foundations', level: 'L1', name: 'Technical Foundations', category: 'Foundations', difficulty: 'Beginner', folder: 'level-1-foundations', description: 'Git & GitHub, DNS, HTTP/HTTPS, TCP/IP, SSH, JSON, YAML, and SQL fundamentals.' },
  { id: '00-start-here', level: 'L0', name: 'Start Here & Roadmap', category: 'Foundation', difficulty: 'Beginner', folder: '00-start-here', description: 'Audit, resume mapping, skills gap analysis, 7-phase roadmap, strategy, priority matrix, and global market overview.' },
  { id: '01-linux-and-os', level: 'L1', name: 'Linux & Operating Systems', category: 'Linux', difficulty: 'Intermediate', folder: '01-linux-and-os', description: 'Linux internals, systemd, performance troubleshooting, Bash, Windows Server, and PowerShell.' },
  { id: '02-networking', level: 'L1', name: 'Networking', category: 'Networking', difficulty: 'Intermediate', folder: '02-networking', description: 'TCP/IP, DNS, TLS, CIDR, Azure networking, Application Gateway, WAF, packet analysis, and Kubernetes networking.' },
  { id: '03-azure-cloud', level: 'L3', name: 'Azure Cloud', category: 'Azure', difficulty: 'Senior', folder: '03-azure-cloud', description: 'Fundamentals to architect level: Landing Zones, Well-Architected Framework, Private Link, DR, and Cost Management.' },
  { id: '04-kubernetes-and-containers', level: 'L2', name: 'Docker, Kubernetes & AKS', category: 'Kubernetes and AKS', difficulty: 'Senior', folder: '04-kubernetes-and-containers', description: 'Docker from zero to production, Kubernetes internals, AKS architecture, Workload Identity, Gateway API, and troubleshooting.' },
  { id: '05-infrastructure-as-code', level: 'L3', name: 'Infrastructure as Code', category: 'Terraform', difficulty: 'Senior', folder: '05-infrastructure-as-code', description: 'Terraform state, locking, modules, AKS production pack, drift detection, ARM Templates, Azure Bicep, and Ansible.' },
  { id: '06-cicd-engineering', level: 'L2', name: 'CI/CD Engineering', category: 'CI/CD', difficulty: 'Intermediate', folder: '06-cicd-engineering', description: 'Jenkins declarative pipelines, Shared Libraries, GitHub Actions, Azure DevOps, GitLab CI, and supply chain scanning.' },
  { id: '07-gitops-and-argocd', level: 'L3', name: 'GitOps & Argo CD', category: 'Argo CD', difficulty: 'Senior', folder: '07-gitops-and-argocd', description: 'Pull-based GitOps, Argo CD architecture, AppProjects, ApplicationSets, drift, rollbacks, Helm, and Kustomize.' },
  { id: '08-devsecops-and-security', level: 'L4', name: 'DevSecOps & Cloud Security', category: 'DevSecOps', difficulty: 'Senior', folder: '08-devsecops-and-security', description: 'SAST, DAST, SCA, Trivy, SBOM, Sigstore Cosign, Kyverno, Defender for Containers, and HIPAA safeguards.' },
  { id: '09-identity-and-access-management', level: 'L4', name: 'Identity & Access Management', category: 'IAM', difficulty: 'Senior', folder: '09-identity-and-access-management', description: 'Microsoft Entra ID, Active Directory, Keycloak/RHBK 26, OAuth2/OIDC/PKCE, JWT, and Workload Identity.' },
  { id: '10-api-management-and-microservices', level: 'L4', name: 'API Management & Microservices', category: 'API Management', difficulty: 'Senior', folder: '10-api-management-and-microservices', description: 'Azure APIM AI Gateway XML policies, JWT validation, semantic caching, Kafka/KRaft, Redis, and Java 8 to 21.' },
  { id: '11-sre-and-observability', level: 'L4', name: 'SRE & Observability', category: 'SRE', difficulty: 'Senior', folder: '11-sre-and-observability', description: 'SLIs/SLOs, error budgets, burn-rate alerts, OpenTelemetry, Prometheus, Grafana, Azure Monitor, and postmortems.' },
  { id: '12-programming-and-automation', level: 'L1', name: 'Programming & Automation', category: 'Programming', difficulty: 'Intermediate', folder: '12-programming-and-automation', description: 'Python, Bash, PowerShell, Groovy, REST API automation, JSON/YAML parsing, and interview coding tasks.' },
  { id: '13-ai-platform-genai-mlops', level: 'L6', name: 'AI Platform, GenAI & MLOps', category: 'AI Platform Engineering', difficulty: 'Architect', folder: '13-ai-platform-genai-mlops', description: 'LLMs, RAG, agents, MCP, GPU AKS, Azure AI Foundry vs Bedrock vs Vertex AI, MLflow, and LLMOps.' },
  { id: '14-aws-and-gcp-platforms', level: 'L3', name: 'AWS & GCP Platforms', category: 'AWS & GCP', difficulty: 'Senior', folder: '14-aws-and-gcp-platforms', description: 'AWS & GCP core services, AKS vs EKS vs GKE, and Terraform multi-cloud portability.' },
  { id: '15-system-design-and-architecture', level: 'L5', name: 'System Design & Architecture', category: 'System Design', difficulty: 'Architect', folder: '15-system-design-and-architecture', description: 'HIPAA AI Platform on Azure, production AKS platform, multi-region DR, zero-trust cloud, and Kafka blueprints.' },
  { id: '16-production-troubleshooting', level: 'L4', name: 'Production Troubleshooting', category: 'Production Troubleshooting', difficulty: 'Senior', folder: '16-production-troubleshooting', description: 'Real-world incident playbooks with symptoms, investigation sequences, exact commands, and prevention.' },
  { id: '22-production-troubleshooting-university', level: 'L4', name: 'Production Troubleshooting University', category: 'Production Troubleshooting', difficulty: 'Senior', folder: '22-production-troubleshooting-university', description: 'Complete 11-part failure playbooks across Linux, Windows, Networking, Docker, Kubernetes/AKS/EKS/GKE, Terraform, CI/CD, GitOps, DB/Redis/Kafka, IAM, and Observability.' },
  { id: '23-policy-and-governance-university', level: 'L4', name: 'Policy & Governance University', category: 'Policy & Governance', difficulty: 'Senior', folder: '23-policy-and-governance-university', description: 'All 17 governance domains: PSS/PSA, quotas, RBAC, NetworkPolicy, Admission/CEL, OPA/Gatekeeper, Kyverno, Azure Policy, AWS SCP, GCP Org Policy, IaC policy, signing, secrets, CI/CD gates, reporting, and safe rollout.' },
  { id: '24-production-engineering-scenarios', level: 'L5', name: 'Production Engineering Scenarios', category: 'Incident Scenarios', difficulty: 'Architect', folder: '24-production-engineering-scenarios', description: '12 end-to-end production war-room scenarios covering investigation, decisions, mitigation, recovery, and prevention.' },
  { id: '17-wipro-project-deep-dive', level: 'L5', name: 'Wipro Healthcare Deep Dive', category: 'Case Studies', difficulty: 'Senior', folder: '17-wipro-project-deep-dive', description: '60s War Story flashcards, sanitized architecture, migrations, HIPAA security, AI platform, and leadership.' },
  { id: '18-personal-projects', level: 'L3', name: 'Personal Projects (AI-Assisted)', category: 'Case Studies', difficulty: 'Intermediate', folder: '18-personal-projects', description: 'Spotin, Vochr, and AquaV deep dives honestly framed around architecture guidance, CI/CD, security, and testing.' },
  { id: '19-interview-question-bank', level: 'L5', name: 'Interview Question Bank', category: 'Interview Practice', difficulty: 'Senior', folder: '19-interview-question-bank', description: 'Standalone Markdown question banks from Fresher to Architect (interactive simulator already live).' },
  { id: '20-global-interview-preparation', level: 'L5', name: 'Global Interview Preparation', category: 'Global Careers', difficulty: 'Intermediate', folder: '20-global-interview-preparation', description: 'Hiring patterns across 13 countries and official visa portals.' },
  { id: '21-career-growth-and-future-tech', level: 'L6', name: 'Career Growth & Future Tech', category: 'Future Technologies', difficulty: 'Architect', folder: '21-career-growth-and-future-tech', description: 'Certifications, Backstage, Crossplane, eBPF/Cilium, Istio, Kyverno, and FinOps.' },
  { id: 'labs', level: 'L2', name: 'Practical Hands-On Labs', category: 'Practical Labs', difficulty: 'Intermediate', folder: 'labs', description: 'Reproducible local-first and guarded cloud labs with cost warnings, validation, and cleanup steps.' },
  { id: 'cheat-sheets', level: 'L1', name: 'Command Cheat Sheets', category: 'Revision', difficulty: 'Intermediate', folder: 'cheat-sheets', description: 'High-signal kubectl, Azure CLI, Terraform, Argo CD, Linux perf, TLS, Docker, Redis, and Kafka references.' },
  { id: 'glossary', level: 'L0', name: 'Engineering Glossary', category: 'Revision', difficulty: 'Beginner', folder: 'glossary', description: 'Plain-English definitions of core DevOps, Cloud, Security, SRE, and AI Platform acronyms.' },
  { id: 'governance', level: 'L0', name: 'Audit, Licenses & Provenance', category: 'Governance', difficulty: 'Beginner', folder: '', description: 'Audit reports, authoritative status tracker, open-source licenses, provenance log, and 20-part quality standard.' },
];

const LEVEL_FOLDERS = {
  L0: 'L0-it-fundamentals',
  L1: 'L1-foundations',
  L2: 'L2-devops-fundamentals',
  L3: 'L3-professional-devops',
  L4: 'L4-advanced-engineering',
  L5: 'L5-senior-and-lead',
  L6: 'L6-specialist-and-architect',
};

const ROOT_GOVERNANCE_DOCS = [
  'README.md',
  '00-REPOSITORY-AUDIT.md',
  'AUDIT-REPORT.md',
  'PHASE-1-ENGINEERING-AUDIT.md',
  'CURRENT-STATE-AUDIT.md',
  'UI-UX-REDESIGN-PLAN.md',
  'CONTENT-GAP-ANALYSIS.md',
  'FINAL-ARCHITECTURE.md',
  'OPEN-SOURCE-RESOURCES.md',
  'THIRD-PARTY-LICENSES.md',
  'CONTENT-PROVENANCE.md',
  'CONTENT-STATUS.md',
  'FEATURE-STATUS.md',
  'DEPLOYMENT-GUIDE.md',
  'SOURCE-INDEX.md',
  'QUALITY-STANDARD.md',
];

const CLOUD_TEMPLATE_DOCS = new Set([
  '04-kubernetes-and-containers/aks-production-troubleshooting.md',
  '05-infrastructure-as-code/README.md',
  '07-gitops-and-argocd/README.md',
  '08-devsecops-and-security/README.md',
  '10-api-management-and-microservices/README.md',
  'labs/02-terraform-azure-aks-module-lab.md',
  'labs/04-k8s-failure-injection-and-debug-lab.md',
  'labs/05-kyverno-and-opa-policy-lab.md',
  'labs/06-local-terraform-opa-policy-lab.md',
  'labs/07-docker-postgres-redis-troubleshooting-lab.md',
  'labs/08-k8s-rbac-quota-limitrange-networkpolicy-lab.md',
  'labs/09-opa-gatekeeper-and-rego-testing-lab.md',
  '23-policy-and-governance-university/01-governance-model-and-kubernetes-native-controls.md',
  '23-policy-and-governance-university/02-admission-opa-gatekeeper-and-kyverno.md',
  '23-policy-and-governance-university/03-cloud-and-iac-policy-as-code.md',
  '23-policy-and-governance-university/05-cloud-governance-deep-dive-gcp-azure-aws.md',
  '23-policy-and-governance-university/06-rego-v1-and-kyverno-advanced-patterns.md',
  '22-production-troubleshooting-university/08-prometheus-grafana-memory-leak-lab.md',
  '04-kubernetes-and-containers/keda-event-driven-autoscaling.md',
  '13-ai-platform-genai-mlops/vllm-mcp-security-and-llmops-evals.md',
]);

function walkFiles(dir, baseDir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '__pycache__' || entry.name.endsWith('.pyc') || entry.name === '.DS_Store') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, baseDir));
    } else if (entry.isFile()) {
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
  const slugCounts = new Map();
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
      const baseSlug = slugify(text) || 'section';
      const seen = slugCounts.get(baseSlug) ?? 0;
      slugCounts.set(baseSlug, seen + 1);
      const id = seen === 0 ? baseSlug : `${baseSlug}-${seen}`;
      headings.push({ level: m[1].length, text, id });
    }
  }
  return headings;
}

function extractUrls(md) {
  const matches = md.match(/https:\/\/[^\s)>\]"'`]+/g) || [];
  return Array.from(new Set(matches.map((u) => u.replace(/[.,;:`]+$/, ''))));
}

function extractCodeCommands(md) {
  const blocks = [];
  const regex = /```(?:bash|sh|shell|hcl|yaml|yml|powershell|ps1|python|xml|groovy)\n([\s\S]*?)```/g;
  let m;
  while ((m = regex.exec(md)) !== null) {
    blocks.push(m[1].trim().slice(0, 800));
  }
  return blocks.join('\n').slice(0, 4000);
}

function inferDocType(relPath) {
  if (relPath.startsWith('labs/')) return 'lab';
  if (relPath.startsWith('cheat-sheets/')) return 'cheat-sheet';
  if (relPath.startsWith('glossary/')) return 'glossary';
  if (relPath.startsWith('15-system-design')) return 'system-design';
  if (relPath.startsWith('16-production-troubleshooting') || relPath.startsWith('22-production-troubleshooting-university') || relPath.startsWith('24-production-engineering-scenarios')) return 'troubleshooting';
  if (relPath.startsWith('17-wipro-project') || relPath.startsWith('18-personal-projects')) return 'project';
  if (
    ROOT_GOVERNANCE_DOCS.includes(relPath) ||
    relPath === 'interview-preparation/README.md'
  ) {
    return 'governance';
  }
  return 'note';
}

function inferDifficulty(relPath, moduleDef) {
  if (relPath.includes('architecture') || relPath.includes('system-design')) return 'Architect';
  if (relPath.includes('troubleshooting') || relPath.includes('wipro')) return 'Senior';
  return moduleDef.difficulty;
}

function inferLanguage(filePath) {
  const name = path.basename(filePath);
  if (name.startsWith('Jenkinsfile')) return 'groovy';
  const ext = path.extname(filePath).toLowerCase();
  const map = {
    '.tf': 'hcl',
    '.tfvars': 'hcl',
    '.yaml': 'yaml',
    '.yml': 'yaml',
    '.xml': 'xml',
    '.sh': 'bash',
    '.ps1': 'powershell',
    '.py': 'python',
    '.groovy': 'groovy',
  };
  return map[ext] ?? 'text';
}

function emptyCounts() {
  return {
    Complete: 0,
    Partial: 0,
    Planned: 0,
    'Needs Review': 0,
    'Needs Hands-On Validation': 0,
  };
}

function evaluateQuality(raw, relPath, docType, plain, words, urls, headings) {
  const lineCount = raw.split('\n').length;
  const codeBlocks = Math.floor((raw.match(/```/g) || []).length / 2);
  const mermaidDiagrams = (raw.match(/```mermaid/g) || []).length;
  const urlCount = urls.length;
  const headingCount = headings.length;
  const hasExerciseOrLab = /(##.*(?:exercise|lab|hands-on|self-assessment|practice|try it|challenge|task)|^###.*(?:exercise|lab|hands-on|self-assessment))/im.test(raw);
  const hasTroubleshootingOrMistakes = /(troubleshoot|debug|symptom|mistake|incident|playbook|runbook|pitfall)/i.test(raw);
  const hasReferences = /(official reference|further reading|official doc|official portal|documentation|source|visa portal)/i.test(raw) || urlCount >= 3;
  const verifyCount = (raw.match(/\[VERIFY WITH USER\]/g) || []).length;
  const flagsHandsOnValidation =
    /Needs Hands-On Validation|not yet executed/i.test(raw) || CLOUD_TEMPLATE_DOCS.has(relPath);
  const declaredMatch = raw.match(/Estimated Time:\*?\*?\s*(\d+)\s*min/i);
  const declaredMinutes = declaredMatch ? Number(declaredMatch[1]) : null;

  const qualitySignals = {
    wordCount: words,
    lineCount,
    codeBlocks,
    mermaidDiagrams,
    urlCount,
    headingCount,
    hasExerciseOrLab,
    hasTroubleshootingOrMistakes,
    hasReferences,
    verifyCount,
    flagsHandsOnValidation,
    declaredMinutes,
  };

  if (verifyCount > 0 && docType !== 'governance') {
    return {
      qualityStatus: 'Needs Review',
      qualityReason: `Contains ${verifyCount} [VERIFY WITH USER] placeholder(s) requiring owner confirmation.`,
      qualitySignals,
    };
  }

  if (flagsHandsOnValidation && docType !== 'governance') {
    return {
      qualityStatus: 'Needs Hands-On Validation',
      qualityReason: 'References unexecuted cloud templates/commands; validate in a sandbox before production use.',
      qualitySignals,
    };
  }

  if (docType === 'governance') {
    if (words >= 180) {
      return {
        qualityStatus: 'Complete',
        qualityReason: `Governance document (${words} words, ${headingCount} sections).`,
        qualitySignals,
      };
    }
    return {
      qualityStatus: 'Partial',
      qualityReason: `Brief root summary (${words} words).`,
      qualitySignals,
    };
  }

  if (docType === 'cheat-sheet') {
    if (codeBlocks >= 5 && headingCount >= 5) {
      return {
        qualityStatus: 'Complete',
        qualityReason: `Reference command sheet (${codeBlocks} code blocks across ${headingCount} topics).`,
        qualitySignals,
      };
    }
    return {
      qualityStatus: 'Partial',
      qualityReason: `Starter command sheet (${codeBlocks} code blocks).`,
      qualitySignals,
    };
  }

  if (docType === 'glossary') {
    if (words >= 400) {
      return {
        qualityStatus: 'Complete',
        qualityReason: `Plain-English glossary (${words} words).`,
        qualitySignals,
      };
    }
    return {
      qualityStatus: 'Partial',
      qualityReason: `Compact glossary (${words} words).`,
      qualitySignals,
    };
  }

  const missing = [];
  if (words < 650) missing.push(`depth (${words}/650w)`);
  if (!hasExerciseOrLab && docType !== 'project') missing.push('exercises/self-check');
  if (!hasTroubleshootingOrMistakes) missing.push('troubleshooting/mistakes');
  if (!hasReferences || urlCount === 0) missing.push('official references');

  if (missing.length === 0) {
    return {
      qualityStatus: 'Complete',
      qualityReason: `Meets substantive standard (${words} words, exercises, troubleshooting, ${urlCount} official links).`,
      qualitySignals,
    };
  }

  return {
    qualityStatus: 'Partial',
    qualityReason: `Missing ${missing.join(', ')}.`,
    qualitySignals,
  };
}

function classifyContent(raw, relPath, docType, words, qualitySignals, qualityStatus) {
  if (docType === 'lab' || relPath.endsWith('-lab.md')) return 'Lab';
  if (docType === 'cheat-sheet' || docType === 'glossary' || docType === 'governance') {
    return 'Short reference note';
  }
  const hasTodoPlaceholder = /\b_TBD_\b|\[VERIFY WITH USER\]/i.test(raw);
  if (words < 150 || (hasTodoPlaceholder && qualityStatus === 'Needs Review')) {
    return 'Placeholder or incomplete content';
  }
  if (
    words >= 850 &&
    qualitySignals.headingCount >= 5 &&
    qualitySignals.codeBlocks >= 2 &&
    qualitySignals.hasExerciseOrLab &&
    qualitySignals.hasTroubleshootingOrMistakes &&
    qualitySignals.urlCount >= 3
  ) {
    return 'Complete educational course';
  }
  if (words >= 500) {
    return 'Substantive technical guide';
  }
  return 'Short reference note';
}

function inferTechnicalValidationStatus(qualityStatus) {
  if (qualityStatus === 'Needs Review') return 'Needs Owner Review ([VERIFY WITH USER])';
  if (qualityStatus === 'Needs Hands-On Validation') return 'Needs Hands-On Validation';
  return 'Docs Only — Not Runtime-Tested';
}

function inferModuleLabStatus(moduleId) {
  const linked = MODULE_LINKED_LABS[moduleId] ?? [];
  if (linked.length === 0) return 'No Lab Linked';
  return 'Lab Written — Needs Sandbox Validation';
}

function resetDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

async function importTsModule(entryFile) {
  const result = await esbuild({
    entryPoints: [entryFile],
    bundle: false,
    format: 'esm',
    write: false,
  });
  const code = result.outputFiles[0].text;
  const encoded = Buffer.from(code, 'utf8').toString('base64');
  return import(`data:text/javascript;base64,${encoded}`);
}

function buildContentStatusMarkdown(manifest) {
  const ccs = manifest.contentClassSummary;
  const lq = manifest.learningQualitySummary;
  const lines = [
    '# Content Status Tracker (Auto-Generated)',
    '',
    '> **Single Source of Truth:** This file is generated automatically by `npm run index:content` from the authoritative curriculum manifest (`curriculum-manifest.json` v3.0.0 / `public/content/manifest.json`). Do not edit counts manually.',
    '> **Honesty Rule:** Governance/audit documents are tracked separately so they never inflate technical lesson completion metrics. No module is marked Complete merely because a README or config file exists.',
    '',
    `Last generated: **${manifest.generatedAt.slice(0, 10)}**`,
    '',
    '## Authoritative Summary',
    '',
    '| Metric | Count |',
    '| :--- | ---: |',
    `| Modules with files | ${manifest.availableModules} / ${manifest.totalModules} |`,
    `| Total indexed Markdown documents | ${manifest.totalDocs} (${manifest.totalLearningDocs} learning + ${manifest.totalGovernanceDocs} governance/audit) |`,
    `| Executable config & script files | ${manifest.totalConfigFiles} |`,
    `| Interactive simulator scenarios | ${manifest.totalSimulatorQuestions} |`,
    `| Multiple-choice / scenario quizzes | ${manifest.totalQuizQuestions} |`,
    '',
    '### 6-Category Content Classification (Evidence-Based)',
    '',
    '| Classification | Count | Definition |',
    '| :--- | ---: | :--- |',
    `| **Complete educational course** | ${ccs['Complete educational course']} | >=850w, >=5 headings, >=2 code blocks, exercises, troubleshooting, >=3 official URLs |`,
    `| **Substantive technical guide** | ${ccs['Substantive technical guide']} | >=500w technical guide (may lack exercises, references, or sandbox validation) |`,
    `| **Short reference note** | ${ccs['Short reference note']} | Cheat sheets, glossary, governance docs, or concise 150–499w notes |`,
    `| **Configuration example** | ${ccs['Configuration example']} | Executable YAML, HCL, Rego, XML, Groovy, Bash, PowerShell, or Python files |`,
    `| **Lab** | ${ccs['Lab']} | Hands-on lab playbooks (` + '`labs/`' + ` or ` + '`*-lab.md`' + `) |`,
    `| **Placeholder or incomplete content** | ${ccs['Placeholder or incomplete content']} | Stub <150w or contains unconfirmed ` + '`[VERIFY WITH USER]`' + ` / ` + '`_TBD_`' + ` entries |`,
    '',
    '### Learning Documents Completion Breakdown (Excludes Audit/Governance Files)',
    '',
    '| Status | Learning Docs | Meaning |',
    '| :--- | ---: | :--- |',
    `| **Complete** | ${lq.Complete} | Meets depth, exercise, troubleshooting, and official reference criteria |`,
    `| **Partial** | ${lq.Partial} | Exists with useful content, but lacks full depth, exercises, troubleshooting, or official refs |`,
    `| **Needs Review** | ${lq['Needs Review']} | Contains ` + '`[VERIFY WITH USER]`' + ` placeholders requiring owner confirmation |`,
    `| **Needs Hands-On Validation** | ${lq['Needs Hands-On Validation']} | Contains or pairs with cloud manifests/scripts not yet executed in a live sandbox |`,
    `| **Planned** | ${lq.Planned} | No file created yet |`,
    '',
    '## Module Status',
    '',
    '| Module | Level | Status | Docs | Configs | Lab Status | Complete | Partial | Review | Sandbox Val. |',
    '| :--- | :---: | :--- | ---: | ---: | :--- | ---: | ---: | ---: | ---: |',
  ];

  for (const mod of manifest.modules) {
    lines.push(
      `| ${mod.name} (\`${mod.id}\`) | ${mod.level} | **${mod.qualityStatus}** | ${mod.docCount} | ${mod.configCount} | ${mod.practicalLabStatus} | ${mod.statusCounts.Complete} | ${mod.statusCounts.Partial} | ${mod.statusCounts['Needs Review']} | ${mod.statusCounts['Needs Hands-On Validation']} |`
    );
  }

  lines.push('', '## Per-Document Evidence Audit', '', '| Path | Level | Classification | Words | Code | URLs | Status | Validation | Evidence Note |', '| :--- | :---: | :--- | ---: | ---: | ---: | :--- | :--- | :--- |');

  for (const d of manifest.docs) {
    const s = d.qualitySignals;
    lines.push(
      `| \`${d.path}\` | ${d.level} | ${d.contentClass} | ${s.wordCount} | ${s.codeBlocks} | ${s.urlCount} | **${d.qualityStatus}** | ${d.technicalValidationStatus} | ${d.qualityReason.replace(/\|/g, '/')} |`
    );
  }

  if (manifest.configFiles.length > 0) {
    lines.push('', '## Executable Config & Script Companion Files (`Configuration example`)', '', '| Path | Module | Language | Lines | Validation Status |', '| :--- | :--- | :--- | ---: | :--- |');
    for (const cfg of manifest.configFiles) {
      lines.push(`| \`${cfg.path}\` | ${cfg.moduleName} | ${cfg.language} | ${cfg.lineCount} | ${cfg.technicalValidationStatus} |`);
    }
  }

  lines.push('');
  return lines.join('\n');
}

function buildQuestionsMarkdown(questions) {
  const levels = Array.from(new Set(questions.map((q) => q.level))).join(', ');
  const lines = [
    '# Interview Questions & Structured Answers',
    '',
    `> Auto-generated from \`src/data/interviewQuestions.ts\` (**${questions.length} scenarios** spanning: ${levels}).`,
    '',
    '---',
    '',
  ];
  for (const q of questions) {
    lines.push(`## ${q.id.toUpperCase()} — ${q.topic} (${q.level} · Difficulty ${q.difficulty}/6)`);
    lines.push('', `**Question:** ${q.question}`, '');
    lines.push(`**Short Answer (15–30s):** ${q.shortAnswer}`, '');
    lines.push(`**Detailed Answer:** ${q.detailedAnswer}`, '');
    lines.push(`**Project Connection:** ${q.projectConnection}`, '');
    if (q.commandsOrConfig) {
      lines.push('**Commands / Config:**', '```bash', q.commandsOrConfig, '```', '');
    }
    lines.push('**Follow-up Questions:**');
    q.followUps.forEach((f) => lines.push(`- ${f}`));
    lines.push('', '**Common Mistakes:**');
    q.commonMistakes.forEach((m) => lines.push(`- ${m}`));
    lines.push('', `**What the Interviewer Tests:** ${q.whatInterviewerTests}`, '', '---', '');
  }
  return lines.join('\n');
}

function buildQuizzesMarkdown(quizzes) {
  const lines = [
    '# Knowledge-Check Quizzes & Answer Keys (L0–L6)',
    '',
    `> Auto-generated from \`src/data/universityCatalog.ts\` (**${quizzes.length} questions** covering Levels L0 through L6). Attempt each question before reading the answer key.`,
    '',
    '---',
    '',
  ];
  for (const q of quizzes) {
    lines.push(`## ${q.id} — ${q.level} · ${q.category} · ${q.topic}`);
    lines.push('', `**Question:** ${q.question}`, '');
    q.options.forEach((opt, i) => lines.push(`${i + 1}. ${opt}`));
    lines.push('', `<details><summary>Reveal Answer &amp; Explanation</summary>`, '', `**Correct Answer:** ${q.options[q.correctIndex]}`, '', `**Explanation:** ${q.explanation}`, '', `**Linked Lesson ID:** \`${q.linkedDocId}\``, '', `</details>`, '', '---', '');
  }
  return lines.join('\n');
}

function writeStudyNotesLibrary(manifest, questions, quizzes, configFiles) {
  resetDir(STUDY_DIR);

  const lessonsDir = path.join(STUDY_DIR, '01-lessons-by-level');
  const labsDir = path.join(STUDY_DIR, '04-labs-and-configs');
  const refDir = path.join(STUDY_DIR, '05-cheat-sheets-and-glossary');
  const govDir = path.join(STUDY_DIR, '06-audit-and-governance');

  [lessonsDir, labsDir, refDir, govDir].forEach((d) => fs.mkdirSync(d, { recursive: true }));

  const indexRows = [];

  for (const doc of manifest.docs) {
    const srcAbs = path.join(OUT_FILES_DIR, path.basename(doc.file));
    let destRel = '';
    if (doc.docType === 'governance') {
      const flat = path.basename(doc.path);
      destRel = doc.path === 'interview-preparation/README.md'
        ? '06-audit-and-governance/interview-preparation-README.md'
        : `06-audit-and-governance/${flat}`;
    } else if (doc.docType === 'lab') {
      destRel = `04-labs-and-configs/${path.basename(doc.path)}`;
    } else if (doc.docType === 'cheat-sheet') {
      destRel = `05-cheat-sheets-and-glossary/cheat-sheets-${path.basename(doc.path)}`;
    } else if (doc.docType === 'glossary') {
      destRel = `05-cheat-sheets-and-glossary/glossary-${path.basename(doc.path)}`;
    } else {
      const lvlFolder = LEVEL_FOLDERS[doc.level ?? 'L0'] ?? 'L0-it-fundamentals';
      const safeName = doc.path.replace(/\//g, '__');
      destRel = `01-lessons-by-level/${lvlFolder}/${safeName}`;
    }

    const destAbs = path.join(STUDY_DIR, destRel);
    fs.mkdirSync(path.dirname(destAbs), { recursive: true });
    fs.copyFileSync(srcAbs, destAbs);
    indexRows.push({ doc, destRel });
  }

  for (const cfg of configFiles) {
    const srcAbs = path.join(KB_DIR, cfg.path);
    const safeCfg = cfg.path.replace(/\//g, '__');
    const destAbs = path.join(labsDir, 'configs', safeCfg);
    fs.mkdirSync(path.dirname(destAbs), { recursive: true });
    fs.copyFileSync(srcAbs, destAbs);
  }

  fs.writeFileSync(path.join(STUDY_DIR, '02-interview-questions-and-answers.md'), buildQuestionsMarkdown(questions), 'utf-8');
  fs.writeFileSync(path.join(STUDY_DIR, '03-quizzes-and-answers.md'), buildQuizzesMarkdown(quizzes), 'utf-8');

  const readme = [
    '# Study Notes Library — Complete Standalone Reading Folder',
    '',
    '> **Auto-generated single folder** containing ALL lessons, notes, interview Q&A, quizzes with answer keys, hands-on labs, executable configs, cheat sheets, glossary, and audit/governance documents so you can read, search, or download everything from one place anytime.',
    '> Generated automatically by `npm run index:content` from the canonical sources (`interview-preparation/`, `src/data/`, and root docs). **Source files are never deleted.**',
    '',
    '## Quick Jump',
    `- **[Interview Questions & Structured Answers (${questions.length} scenarios)](./02-interview-questions-and-answers.md)**`,
    `- **[Knowledge-Check Quizzes & Answer Keys (${quizzes.length} questions, L0–L6)](./03-quizzes-and-answers.md)**`,
    `- **[Labs & Executable Configs (${configFiles.length} code/manifest files)](./04-labs-and-configs/)**`,
    `- **[Cheat Sheets & Plain-English Glossary](./05-cheat-sheets-and-glossary/)**`,
    `- **[Audit Reports, Status & Governance Docs](./06-audit-and-governance/)**`,
    '',
    '## All Lessons & Notes by Level',
    '',
  ];

  for (const lvl of ['L0', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6']) {
    const items = indexRows.filter((r) => r.doc.level === lvl && !['governance'].includes(r.doc.docType));
    if (items.length === 0) continue;
    readme.push(`### ${lvl} — ${LEVEL_FOLDERS[lvl]}`, '', '| Lesson | Module | Status | Words |', '| :--- | :--- | :--- | ---: |');
    for (const { doc, destRel } of items) {
      readme.push(`| [${doc.title.replace(/\|/g, '/')}](./${destRel}) | ${doc.moduleName} | **${doc.qualityStatus}** | ${doc.wordCount} |`);
    }
    readme.push('');
  }

  readme.push('### Executable Configs & Scripts (`04-labs-and-configs/configs/`)', '', '| File | Module | Language | Status |', '| :--- | :--- | :--- | :--- |');
  for (const cfg of configFiles) {
    const safeCfg = cfg.path.replace(/\//g, '__');
    readme.push(`| [\`${cfg.path}\`](./04-labs-and-configs/configs/${safeCfg}) | ${cfg.moduleName} | ${cfg.language} | ${cfg.qualityStatus} |`);
  }

  readme.push('', '### Audit, Status & Governance (`06-audit-and-governance/`)', '', '| Document | Status |', '| :--- | :--- |');
  for (const { doc, destRel } of indexRows.filter((r) => r.doc.docType === 'governance')) {
    readme.push(`| [${doc.title.replace(/\|/g, '/')}](./${destRel}) | **${doc.qualityStatus}** |`);
  }

  fs.writeFileSync(path.join(STUDY_DIR, 'README.md'), readme.join('\n') + '\n', 'utf-8');
}

async function main() {
  resetDir(OUT_FILES_DIR);

  // Dynamically load TS question banks with zero duplication
  const iqMod = await importTsModule(path.join(ROOT, 'src', 'data', 'interviewQuestions.ts'));
  const uniMod = await importTsModule(path.join(ROOT, 'src', 'data', 'universityCatalog.ts'));
  const simulatorQuestions = iqMod.SIMULATOR_QUESTIONS ?? [];
  const quizQuestions = uniMod.QUIZ_BANK ?? [];

  const docs = [];
  const searchEntries = [];
  const configFiles = [];

  function processMarkdownFile(sourceAbsPath, relPath, moduleId, moduleDef) {
    const raw = fs.readFileSync(sourceAbsPath, 'utf-8');
    const id = relPath.replace(/\.md$/, '').replace(/\//g, '__');
    const fileOutName = `${id}.md`;
    fs.writeFileSync(path.join(OUT_FILES_DIR, fileOutName), raw, 'utf-8');

    const title = extractTitle(raw, path.basename(relPath, '.md'));
    const plain = stripMarkdown(raw);
    const words = plain ? plain.split(' ').length : 0;
    const estMinutes = Math.max(1, Math.round(words / 210));
    const headings = extractHeadings(raw);
    const urls = extractUrls(raw);
    const docType = inferDocType(relPath);
    const difficulty = inferDifficulty(relPath, moduleDef);
    const { qualityStatus, qualityReason, qualitySignals } = evaluateQuality(
      raw,
      relPath,
      docType,
      plain,
      words,
      urls,
      headings
    );
    const needsVerification = qualitySignals.verifyCount > 0;
    const hasCostWarning = /CLOUD COST WARNING|billable resources/i.test(raw);
    const isLocalFree = /Free \/ Local Only|zero Azure spend|zero cost/i.test(raw);
    const summary = plain.slice(0, 220) + (plain.length > 220 ? '…' : '');
    const codeCommands = extractCodeCommands(raw);

    const contentClass = classifyContent(raw, relPath, docType, words, qualitySignals, qualityStatus);
    const technicalValidationStatus = inferTechnicalValidationStatus(qualityStatus);
    const practicalLabStatus =
      contentClass === 'Lab'
        ? 'Lab Written — Needs Sandbox Validation'
        : inferModuleLabStatus(moduleId);

    const entry = {
      id,
      lessonId: id,
      courseId: moduleId,
      title,
      path: relPath,
      file: `content/files/${fileOutName}`,
      moduleId,
      moduleName: moduleDef.name,
      category: moduleDef.category,
      level: moduleDef.level,
      learningLevel: moduleDef.level,
      prerequisites: MODULE_PREREQUISITES[moduleId] ?? [],
      actualContentFiles: [relPath],
      docType,
      contentClass,
      difficulty,
      qualityStatus,
      lessonCompletionStatus: qualityStatus,
      practicalLabStatus,
      technicalValidationStatus,
      qualityReason,
      qualitySignals,
      wordCount: words,
      estMinutes,
      headings,
      urls,
      officialReferences: urls,
      needsVerification,
      hasCostWarning,
      isLocalFree,
      summary,
    };

    docs.push(entry);

    searchEntries.push({
      id,
      kind: docType,
      title,
      moduleId,
      moduleName: moduleDef.name,
      difficulty,
      headings: headings.map((h) => h.text).join(' · '),
      body: plain.slice(0, 16000),
      commands: codeCommands,
      urls: urls.slice(0, 15),
    });

    return entry;
  }

  // 1. Root governance markdown files
  const govDef = MODULE_DEFINITIONS.find((m) => m.id === 'governance');
  for (const file of ROOT_GOVERNANCE_DOCS) {
    const full = path.join(ROOT, file);
    if (fs.existsSync(full)) {
      processMarkdownFile(full, file, 'governance', govDef);
    }
  }

  // 2. Walk interview-preparation/** for both Markdown and companion executable config files
  const kbFiles = walkFiles(KB_DIR, KB_DIR);
  for (const rel of kbFiles) {
    const full = path.join(KB_DIR, rel);
    if (rel.endsWith('.md')) {
      if (rel === 'README.md') {
        processMarkdownFile(full, `interview-preparation/${rel}`, 'governance', govDef);
        continue;
      }
      const topFolder = rel.split('/')[0];
      const modDef = MODULE_DEFINITIONS.find((m) => m.folder === topFolder) ?? MODULE_DEFINITIONS[0];
      processMarkdownFile(full, rel, modDef.id, modDef);
    } else {
      const topFolder = rel.split('/')[0];
      const modDef = MODULE_DEFINITIONS.find((m) => m.folder === topFolder) ?? MODULE_DEFINITIONS[0];
      const rawCfg = fs.readFileSync(full, 'utf-8');
      const stat = fs.statSync(full);
      configFiles.push({
        path: rel,
        moduleId: modDef.id,
        moduleName: modDef.name,
        language: inferLanguage(rel),
        lineCount: rawCfg.split('\n').length,
        sizeBytes: stat.size,
        contentClass: 'Configuration example',
        qualityStatus: 'Needs Hands-On Validation',
        technicalValidationStatus: 'Needs Hands-On Validation',
      });
    }
  }

  const qualitySummary = emptyCounts();
  const learningQualitySummary = emptyCounts();
  const contentClassSummary = {
    'Complete educational course': 0,
    'Substantive technical guide': 0,
    'Short reference note': 0,
    'Configuration example': configFiles.length,
    Lab: 0,
    'Placeholder or incomplete content': 0,
  };
  let totalLearningDocs = 0;
  let totalGovernanceDocs = 0;
  for (const d of docs) {
    qualitySummary[d.qualityStatus] += 1;
    contentClassSummary[d.contentClass] += 1;
    if (d.docType === 'governance') {
      totalGovernanceDocs += 1;
    } else {
      totalLearningDocs += 1;
      learningQualitySummary[d.qualityStatus] += 1;
    }
  }

  const moduleQualitySummary = emptyCounts();
  const modules = MODULE_DEFINITIONS.map((m) => {
    const modDocs = docs.filter((d) => d.moduleId === m.id);
    const modConfigs = configFiles.filter((c) => c.moduleId === m.id);
    const totalMinutes = modDocs.reduce((sum, d) => sum + d.estMinutes, 0);
    const statusCounts = emptyCounts();
    for (const d of modDocs) statusCounts[d.qualityStatus] += 1;

    let qualityStatus = 'Planned';
    if (modDocs.length === 0) {
      qualityStatus = 'Planned';
    } else if (statusCounts.Complete === modDocs.length) {
      qualityStatus = 'Complete';
    } else if (statusCounts['Needs Review'] > 0) {
      qualityStatus = 'Needs Review';
    } else if (statusCounts['Needs Hands-On Validation'] > 0) {
      qualityStatus = 'Needs Hands-On Validation';
    } else {
      qualityStatus = 'Partial';
    }
    moduleQualitySummary[qualityStatus] += 1;

    const modRefs = Array.from(new Set(modDocs.flatMap((d) => d.officialReferences ?? []))).slice(0, 20);
    const modTechValidation =
      statusCounts['Needs Review'] > 0
        ? 'Needs Owner Review ([VERIFY WITH USER])'
        : statusCounts['Needs Hands-On Validation'] > 0 || modConfigs.length > 0
          ? 'Needs Hands-On Validation'
          : 'Docs Only — Not Runtime-Tested';

    return {
      id: m.id,
      courseId: m.id,
      level: m.level,
      learningLevel: m.level,
      name: m.name,
      category: m.category,
      difficulty: m.difficulty,
      description: m.description,
      prerequisites: MODULE_PREREQUISITES[m.id] ?? [],
      docCount: modDocs.length,
      configCount: modConfigs.length,
      estMinutes: totalMinutes,
      status: modDocs.length > 0 ? 'available' : 'planned',
      qualityStatus,
      lessonCompletionStatus: qualityStatus,
      practicalLabStatus: inferModuleLabStatus(m.id),
      technicalValidationStatus: modTechValidation,
      actualContentFiles: [...modDocs.map((d) => d.path), ...modConfigs.map((c) => c.path)],
      officialReferences: modRefs,
      statusCounts,
      docIds: modDocs.map((d) => d.id),
    };
  });

  const manifest = {
    schemaVersion: '3.0.0',
    generatedAt: new Date().toISOString(),
    sourceOfTruth: 'scripts/generate-content-index.mjs',
    totalDocs: docs.length,
    totalLearningDocs,
    totalGovernanceDocs,
    totalConfigFiles: configFiles.length,
    totalSimulatorQuestions: simulatorQuestions.length,
    totalQuizQuestions: quizQuestions.length,
    availableModules: modules.filter((m) => m.docCount > 0).length,
    totalModules: modules.length,
    qualitySummary,
    learningQualitySummary,
    contentClassSummary,
    moduleQualitySummary,
    modules,
    docs,
    configFiles,
  };

  // Write auto-generated CONTENT-STATUS.md and sync its copy inside public/content/files/
  const statusMd = buildContentStatusMarkdown(manifest);
  fs.writeFileSync(path.join(ROOT, 'CONTENT-STATUS.md'), statusMd, 'utf-8');
  fs.writeFileSync(path.join(OUT_FILES_DIR, 'CONTENT-STATUS.md'), statusMd, 'utf-8');

  // Write single authoritative manifest to both public/content/manifest.json and repo root curriculum-manifest.json
  const manifestJson = JSON.stringify(manifest, null, 2);
  fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), manifestJson, 'utf-8');
  fs.writeFileSync(path.join(ROOT, 'curriculum-manifest.json'), manifestJson, 'utf-8');
  fs.writeFileSync(path.join(OUT_DIR, 'search-index.json'), JSON.stringify(searchEntries), 'utf-8');

  // Write standalone browsable study-notes/ folder
  writeStudyNotesLibrary(manifest, simulatorQuestions, quizQuestions, configFiles);

  console.log(
    `Authoritative manifest v3.0.0: ${docs.length} docs (${totalLearningDocs} learning + ${totalGovernanceDocs} governance), ${configFiles.length} configs, ${simulatorQuestions.length} Q&As, ${quizQuestions.length} quizzes across ${manifest.availableModules}/${manifest.totalModules} modules.`
  );
  console.log('Content classifications:', JSON.stringify(contentClassSummary));
  console.log('Learning quality breakdown:', JSON.stringify(learningQualitySummary));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
