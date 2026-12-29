import type { LearningLevel } from '../portal/types';

export interface LevelMeta {
  id: LearningLevel;
  title: string;
  subtitle: string;
  audience: string;
  focus: string[];
  recommendedDocId: string;
}

export const LEARNING_LEVELS: LevelMeta[] = [
  {
    id: 'L0',
    title: 'Level 0 — Computer & IT Fundamentals',
    subtitle: 'Start here with zero technical background',
    audience: 'Absolute Beginners',
    focus: ['Hardware & OS', 'Servers & APIs', 'Databases', 'VMs & Cloud', 'SDLC & Environments'],
    recommendedDocId: 'level-0-it-fundamentals__01-computers-os-and-apps',
  },
  {
    id: 'L1',
    title: 'Level 1 — Technical Foundations',
    subtitle: 'Core everyday tools of every engineer',
    audience: 'Beginners & Switchers',
    focus: ['Git & GitHub', 'DNS, TCP/IP, HTTP/HTTPS, SSH', 'JSON, YAML & SQL', 'Linux & Windows Basics', 'Bash, PowerShell & Python'],
    recommendedDocId: 'level-1-foundations__01-git-and-github-from-zero',
  },
  {
    id: 'L2',
    title: 'Level 2 — DevOps Fundamentals',
    subtitle: 'Containers, CI/CD & automated delivery',
    audience: 'Aspiring DevOps Engineers',
    focus: ['Docker from Zero', 'Multi-Stage Builds', 'Container Registries', 'Jenkins & GitHub Actions', 'Hands-on Labs'],
    recommendedDocId: '04-kubernetes-and-containers__docker-from-zero-to-production',
  },
  {
    id: 'L3',
    title: 'Level 3 — Professional DevOps Engineering',
    subtitle: 'Kubernetes, Terraform, Cloud & GitOps',
    audience: 'Junior to Mid Engineers',
    focus: ['AKS & Kubernetes', 'Terraform IaC Pack', 'Argo CD GitOps', 'Azure / AWS / GCP', 'Production Projects'],
    recommendedDocId: '05-infrastructure-as-code__README',
  },
  {
    id: 'L4',
    title: 'Level 4 — Advanced Engineering',
    subtitle: 'DevSecOps, APIM, Reliability & Troubleshooting',
    audience: 'Mid to Senior Engineers',
    focus: ['Supply Chain Security (Trivy/SBOM/Cosign)', 'Kyverno & Defender', 'Azure APIM AI Gateway', 'Production Runbooks'],
    recommendedDocId: '08-devsecops-and-security__README',
  },
  {
    id: 'L5',
    title: 'Level 5 — Senior & Lead Engineering',
    subtitle: 'System design, case studies & global interviews',
    audience: 'Senior & Lead Engineers',
    focus: ['HIPAA AI Platform Architecture', 'Wipro Healthcare Case Study', '60s War Story Flashcards', 'Global Hiring Expectations'],
    recommendedDocId: '15-system-design-and-architecture__hipaa-ai-platform-azure',
  },
  {
    id: 'L6',
    title: 'Level 6 — Specialist & Architect',
    subtitle: 'AI Platform, GPU infrastructure & future tech',
    audience: 'Staff & Architects',
    focus: ['AI Foundry & Agentic FastAPI', 'GPU AKS Node Pools', 'FinOps & Governance', 'Backstage, Crossplane & eBPF/Cilium'],
    recommendedDocId: '13-ai-platform-genai-mlops__README',
  },
];

export interface CareerTrack {
  id: string;
  title: string;
  summary: string;
  coreSkills: string[];
  targetLevel: LearningLevel;
  certHint: string;
  startDocId: string;
}

export const CAREER_TRACKS: CareerTrack[] = [
  { id: 'devops', title: 'DevOps Engineer', summary: 'Automate CI/CD, containers, cloud infra, and reliable releases.', coreSkills: ['Linux', 'Git', 'Docker', 'Jenkins / GHA', 'Terraform', 'Kubernetes'], targetLevel: 'L3', certHint: 'AZ-400 / CKA', startDocId: 'level-0-it-fundamentals__01-computers-os-and-apps' },
  { id: 'azure-devops', title: 'Azure DevOps Engineer', summary: 'Build enterprise Azure platforms, AKS clusters, and pipelines.', coreSkills: ['Azure', 'AKS', 'Terraform', 'APIM', 'Key Vault', 'Entra ID'], targetLevel: 'L4', certHint: 'AZ-104 / AZ-400', startDocId: '05-infrastructure-as-code__README' },
  { id: 'devsecops', title: 'DevSecOps Engineer', summary: 'Shift-left scanning, SBOM signing, policy-as-code, and runtime defense.', coreSkills: ['Trivy', 'Cosign', 'Kyverno', 'SonarQube', 'Defender', 'HIPAA'], targetLevel: 'L4', certHint: 'CKS / AZ-500', startDocId: '08-devsecops-and-security__README' },
  { id: 'sre', title: 'Site Reliability Engineer (SRE)', summary: 'SLIs/SLOs, troubleshooting, incident response, and resilience.', coreSkills: ['Linux Perf', 'Kubernetes Debug', 'Prometheus', 'Grafana', 'RCA'], targetLevel: 'L4', certHint: 'CKA', startDocId: '16-production-troubleshooting__README' },
  { id: 'platform', title: 'Platform / AI Platform Engineer', summary: 'Self-service GitOps platforms, APIM AI Gateways, and secure GPU AKS.', coreSkills: ['Argo CD', 'APIM AI Gateway', 'FastAPI', 'AI Foundry', 'Terraform'], targetLevel: 'L6', certHint: 'AZ-305 / CKA', startDocId: '10-api-management-and-microservices__README' },
  { id: 'architect', title: 'Cloud Solutions Architect', summary: 'Design regulated multi-region, cost-aware, zero-trust systems.', coreSkills: ['System Design', 'Private Link', 'DR', 'FinOps', 'Compliance'], targetLevel: 'L6', certHint: 'AZ-305 / AWS SA Pro', startDocId: '15-system-design-and-architecture__hipaa-ai-platform-azure' },
];

export interface QuizQuestion {
  id: string;
  level: LearningLevel;
  category: 'Multiple Choice' | 'Scenario' | 'Command' | 'Find the Error' | 'Architecture';
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  linkedDocId: string;
}

export const QUIZ_BANK: QuizQuestion[] = [
  {
    id: 'q-l0-ram-disk',
    level: 'L0',
    category: 'Multiple Choice',
    topic: 'IT Fundamentals',
    question: 'If a server suddenly loses power, which data is cleared immediately?',
    options: ['Files saved on an SSD disk', 'Variables held temporarily in RAM', 'Records committed to a database disk', 'Backups stored in cloud storage'],
    correctIndex: 1,
    explanation: 'RAM is fast temporary memory cleared whenever power stops. SSDs and database storage keep data permanently across reboots.',
    linkedDocId: 'level-0-it-fundamentals__01-computers-os-and-apps',
  },
  {
    id: 'q-l1-http-401-403',
    level: 'L1',
    category: 'Scenario',
    topic: 'Networking & HTTP',
    question: 'A user logs in successfully with a valid token, then calls an admin API and gets denied. Which HTTP status code should the API return?',
    options: ['401 Unauthorized', '403 Forbidden', '404 Not Found', '502 Bad Gateway'],
    correctIndex: 1,
    explanation: '401 means "who are you?" (missing/invalid token). 403 means you are authenticated, but you lack permission for that action.',
    linkedDocId: 'level-1-foundations__02-networking-dns-http-tcp-ssh',
  },
  {
    id: 'q-l1-yaml-error',
    level: 'L1',
    category: 'Find the Error',
    topic: 'YAML Basics',
    question: 'Why does a Kubernetes YAML manifest frequently fail to parse after editing in a basic editor?',
    options: ['YAML requires semicolons at line ends', 'Tabs were mixed with spaces for indentation', 'Strings must always be wrapped in parentheses', 'YAML does not allow lists'],
    correctIndex: 1,
    explanation: 'YAML relies strictly on spaces for indentation. Mixing tabs and spaces causes immediate parser failures.',
    linkedDocId: 'level-1-foundations__03-json-yaml-sql-basics',
  },
  {
    id: 'q-l2-docker-cache',
    level: 'L2',
    category: 'Find the Error',
    topic: 'Docker',
    question: 'A team complains that changing 1 line of Python code triggers a slow 4-minute pip reinstall in Docker. What fixes it?',
    options: ['Use --no-cache on every docker build', 'Copy requirements.txt and run pip install BEFORE copying the rest of the source code', 'Run the container as root', 'Switch from python:3.12-slim to ubuntu:latest'],
    correctIndex: 1,
    explanation: 'Placing dependency installation before COPY . . lets Docker reuse the cached dependency layer whenever only app code changes.',
    linkedDocId: '04-kubernetes-and-containers__docker-from-zero-to-production',
  },
  {
    id: 'q-l3-gitops-ssa',
    level: 'L3',
    category: 'Architecture',
    topic: 'Argo CD GitOps',
    question: 'Why do teams enable ServerSideApply=true in Argo CD ApplicationSets?',
    options: ['To skip Git history completely', 'To bypass the 262 KB last-applied-configuration annotation limit on large CRDs', 'To disable RBAC checks inside Kubernetes', 'To allow developers to edit Prod manually without drift'],
    correctIndex: 1,
    explanation: 'Server-Side Apply tracks field ownership directly on the API server, avoiding client-side annotation size limits on CRDs like Prometheus or Kyverno.',
    linkedDocId: '07-gitops-and-argocd__README',
  },
  {
    id: 'q-l4-trivy-tfsec',
    level: 'L4',
    category: 'Command',
    topic: 'DevSecOps',
    question: 'Which command replaces the deprecated standalone tfsec scanner for Terraform IaC security checks?',
    options: ['trivy config ./terraform', 'docker scan --tf ./terraform', 'kubectl audit ./terraform', 'helm lint ./terraform'],
    correctIndex: 0,
    explanation: 'tfsec was merged into Aqua Security Trivy. Use `trivy config` (or Checkov) to scan Terraform/Kubernetes misconfigurations.',
    linkedDocId: '08-devsecops-and-security__README',
  },
  {
    id: 'q-l4-apim-cache',
    level: 'L4',
    category: 'Scenario',
    topic: 'Azure APIM AI Gateway',
    question: 'When is Redis semantic caching UNSAFE to enable inside a US Healthcare (HIPAA) AI Gateway?',
    options: ['For public clinic opening-hours FAQs', 'For member-specific prompts containing Protected Health Information (PHI)', 'When paired with TLS 1.2+', 'When using Managed Identity'],
    correctIndex: 1,
    explanation: 'Semantic similarity could match Patient B’s question to Patient A’s cached answer. Disable semantic caching on PHI-bearing routes!',
    linkedDocId: '10-api-management-and-microservices__README',
  },
  {
    id: 'q-l5-linux-command',
    level: 'L5',
    category: 'Command',
    topic: 'Linux Troubleshooting',
    question: 'A Linux server reports "No space left on device", yet `df -h` shows only 40% disk usage. Which command checks inode exhaustion immediately?',
    options: ['free -h', 'df -i', 'ss -tulnp', 'uptime'],
    correctIndex: 1,
    explanation: 'Millions of tiny files can exhaust filesystem inodes even when disk gigabytes remain free. `df -i` reveals inode utilization.',
    linkedDocId: '01-linux-and-os__README',
  },
  {
    id: 'q-l3-terraform-ansible',
    level: 'L3',
    category: 'Architecture',
    topic: 'IaC & Config Mgmt',
    question: 'How do Terraform and Ansible differ in a production enterprise platform?',
    options: ['Ansible tracks cloud state files while Terraform patches Ubuntu packages', 'Terraform provisions immutable cloud infrastructure using state; Ansible configures OS/services over SSH/WinRM idempotently', 'They are identical tools with different YAML syntax', 'Neither supports dry-run validation'],
    correctIndex: 1,
    explanation: 'Use Terraform for provisioning cloud resources (VNets, AKS, Key Vault) and Ansible for agentless day-2 OS/service configuration.',
    linkedDocId: '05-infrastructure-as-code__ansible-fundamentals',
  },
  {
    id: 'q-l3-private-endpoint',
    level: 'L3',
    category: 'Architecture',
    topic: 'Azure Networking',
    question: 'What is the key security advantage of an Azure Private Endpoint over a Service Endpoint?',
    options: ['It eliminates DNS completely', 'It assigns a private VNet IP to the PaaS resource so public network access can be disabled entirely', 'It is free and unlimited across all regions', 'It replaces TLS encryption'],
    correctIndex: 1,
    explanation: 'Private Endpoints bring PaaS resources into your VNet with a private IP, enabling public_network_access_enabled = false for HIPAA zero-trust isolation.',
    linkedDocId: '02-networking__README',
  },
  {
    id: 'q-l4-jwt-aud',
    level: 'L4',
    category: 'Scenario',
    topic: 'IAM & OAuth2',
    question: 'What security risk arises if an API validates a JWT signature and expiry (`exp`) but skips checking the `aud` (audience) claim?',
    options: ['Tokens expire too fast', 'A valid token issued for a different API in the same tenant could be replayed against this API', 'TLS stops working', 'Users cannot log in via MFA'],
    correctIndex: 1,
    explanation: 'Validating `aud` ensures the token was explicitly minted for your API and prevents cross-service token replay attacks.',
    linkedDocId: '09-identity-and-access-management__README',
  },
  {
    id: 'q-l4-sre-budget',
    level: 'L4',
    category: 'Scenario',
    topic: 'SRE & Error Budgets',
    question: 'Approximately how much allowed downtime exists in a 30-day rolling error budget for a 99.9% SLO?',
    options: ['~4.3 minutes', '~43.2 minutes', '~7.2 hours', '0 minutes'],
    correctIndex: 1,
    explanation: '0.1% of 30 days (43,200 minutes) equals 43.2 minutes. When error budget burns quickly, pause risky changes and prioritize reliability.',
    linkedDocId: '11-sre-and-observability__README',
  },
  {
    id: 'q-l6-gpu-taints',
    level: 'L6',
    category: 'Architecture',
    topic: 'AI Platform & GPU AKS',
    question: 'Why should GPU node pools on AKS be tainted (e.g., `nvidia.com/gpu=true:NoSchedule`) with `min_count = 0` in non-prod?',
    options: ['To prevent regular microservices from scheduling on expensive GPUs and avoid paying idle GPU hours', 'To make Kubernetes disable autoscaling', 'To expose GPUs directly to the public internet', 'To bypass container image scanning'],
    correctIndex: 0,
    explanation: 'Taints reserve expensive GPUs exclusively for AI pods with matching tolerations, and min_count = 0 cuts idle spend to zero.',
    linkedDocId: '13-ai-platform-genai-mlops__README',
  },
  {
    id: 'q-l6-ebpf-cilium',
    level: 'L6',
    category: 'Multiple Choice',
    topic: 'Future Tech / eBPF',
    question: 'What problem does Cilium powered by eBPF solve in large Kubernetes clusters?',
    options: ['Replaces Git as version control', 'Replaces slow legacy iptables rules with fast programmable Linux kernel networking, security, and observability', 'Replaces container registries like ACR', 'Removes the need for TLS certificates'],
    correctIndex: 1,
    explanation: 'eBPF runs safe verified programs directly in the Linux kernel, scaling service routing and network policy enforcement far beyond iptables.',
    linkedDocId: '21-career-growth-and-future-tech__README',
  },
  {
    id: 'q-l4-pss-restricted',
    level: 'L4',
    category: 'Multiple Choice',
    topic: 'Pod Security Standards',
    question: 'Which setting is required by the Kubernetes Pod Security Standards `restricted` profile (beyond `baseline`)?',
    options: ['hostNetwork: true', 'runAsNonRoot: true and capabilities.drop: ["ALL"]', 'privileged: true', 'automountServiceAccountToken: true'],
    correctIndex: 1,
    explanation: 'The `restricted` profile enforces `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]`, and `seccompProfile.type: RuntimeDefault` or `Localhost`.',
    linkedDocId: '23-policy-and-governance-university__01-governance-model-and-kubernetes-native-controls',
  },
  {
    id: 'q-l4-netpol-dns',
    level: 'L4',
    category: 'Find the Error',
    topic: 'NetworkPolicy',
    question: 'After applying a default-deny egress `NetworkPolicy` to a namespace, all microservices fail HTTPS calls to external APIs and internal Services with DNS timeouts. What is missing?',
    options: ['An Ingress rule for port 22', 'An Egress rule allowing UDP/TCP port 53 to kube-dns in kube-system', 'Disabling TLS verification', 'Setting replicas to 0'],
    correctIndex: 1,
    explanation: 'Default-deny egress blocks CoreDNS lookups too. Explicitly allow UDP and TCP port 53 to the `kube-system` / `kube-dns` pods using a combined AND selector.',
    linkedDocId: '23-policy-and-governance-university__01-governance-model-and-kubernetes-native-controls',
  },
  {
    id: 'q-l4-gatekeeper-rollout',
    level: 'L4',
    category: 'Scenario',
    topic: 'OPA Gatekeeper',
    question: 'You want to introduce a new Gatekeeper Constraint across 100 production microservices without breaking existing deployments overnight. Which `enforcementAction` do you start with?',
    options: ['deny', 'dryrun (or audit), then warn, then deny', 'delete', 'ignore'],
    correctIndex: 1,
    explanation: 'Safe policy rollout always progresses from `dryrun`/`Audit` (collect violation reports) → `warn` (surface warnings to devs) → `deny`/`Enforce` wave by wave.',
    linkedDocId: '23-policy-and-governance-university__02-admission-opa-gatekeeper-and-kyverno',
  },
  {
    id: 'q-l4-kyverno-argocd',
    level: 'L4',
    category: 'Architecture',
    topic: 'Kyverno & GitOps',
    question: 'What side effect can occur if a Kyverno `mutate` policy injects fields into a Deployment managed by Argo CD?',
    options: ['Pods automatically stop using DNS', 'Argo CD reports perpetual OutOfSync drift between Git and live state', 'Git commits are automatically rewritten', 'Container images are deleted from ACR'],
    correctIndex: 1,
    explanation: 'If live objects contain fields mutated by admission webhooks that do not exist in Git, Argo CD flags `OutOfSync`. Prefer preventive `validate` checks or configure targeted `ignoreDifferences`.',
    linkedDocId: '24-production-engineering-scenarios__02-iac-security-data-and-gitops-incidents',
  },
  {
    id: 'q-l4-azure-policy-effect',
    level: 'L4',
    category: 'Multiple Choice',
    topic: 'Azure Policy',
    question: 'Which Azure Policy effect is classified as a Corrective (remediation) control rather than Preventive or Detective?',
    options: ['Deny', 'Audit', 'DeployIfNotExists / Modify', 'Disabled'],
    correctIndex: 2,
    explanation: '`Deny` is Preventive, `Audit` is Detective, and `DeployIfNotExists`/`Modify` automatically remediate resources (e.g., attaching diagnostic settings) using a Managed Identity.',
    linkedDocId: '23-policy-and-governance-university__03-cloud-and-iac-policy-as-code',
  },
  {
    id: 'q-l4-aws-scp',
    level: 'L4',
    category: 'Scenario',
    topic: 'AWS Organizations SCP',
    question: 'An IAM user in an AWS member account has `AdministratorAccess`, yet gets `AccessDenied` when launching EC2 in `ap-southeast-2`. What is the most likely cause?',
    options: ['AWS IAM cannot launch EC2', 'An Organization Service Control Policy (SCP) restricts approved regions', 'EC2 does not support SSH in that region', 'CloudTrail blocked the request'],
    correctIndex: 1,
    explanation: 'SCPs act as maximum permission boundaries. Effective permission is the intersection of SCP ∩ IAM Identity Policy ∩ Resource Policy.',
    linkedDocId: '23-policy-and-governance-university__03-cloud-and-iac-policy-as-code',
  },
  {
    id: 'q-l4-pending-free-cpu',
    level: 'L4',
    category: 'Scenario',
    topic: 'Kubernetes Troubleshooting',
    question: 'A cluster dashboard shows only 30% actual CPU usage, yet 15 new Pods remain stuck `Pending`. What should you check first?',
    options: ['Whether GitHub is down', 'Pod `Events` and node `Allocated resources` (requests vs actual usage, quota, taints/tolerations, AZ-locked PVCs)', 'Whether Docker Desktop is installed', 'Whether CSS minified cleanly'],
    correctIndex: 1,
    explanation: 'The Kubernetes scheduler evaluates resource **requests**, not live usage, plus ResourceQuota, taints/tolerations, affinity, and PVC zone constraints.',
    linkedDocId: '24-production-engineering-scenarios__01-k8s-and-platform-incidents',
  },
  {
    id: 'q-l5-kafka-lag',
    level: 'L5',
    category: 'Scenario',
    topic: 'Kafka Operations',
    question: 'A Kafka topic has 6 partitions. Consumer lag is climbing rapidly, so the team scales consumer pods from 6 to 12. Why does lag NOT decrease?',
    options: ['Kafka limits pods to 5', 'Only one consumer per group can read a partition at a time — 6 pods sit idle', 'Topics must be deleted after scaling', 'Zookeeper blocks HTTP traffic'],
    correctIndex: 1,
    explanation: 'Consumer-group parallelism is capped by the topic partition count. With 6 partitions, scaling past 6 consumers leaves extra replicas completely idle.',
    linkedDocId: '24-production-engineering-scenarios__02-iac-security-data-and-gitops-incidents',
  },
];

export interface OpenSourceResource {
  name: string;
  url: string;
  topics: string;
  license: string;
  policy: string;
}

export const OPEN_SOURCE_LIBRARY: OpenSourceResource[] = [
  { name: 'bregman-arie/devops-exercises', url: 'https://github.com/bregman-arie/devops-exercises', topics: 'Linux, Jenkins, AWS, K8s, Python & Networking Q&A', license: 'Verify root LICENSE (mixed summaries)', policy: 'Link + Independent explanation' },
  { name: 'bregman-arie/devops-resources', url: 'https://github.com/bregman-arie/devops-resources', topics: 'Curated directory of DevOps tools & links', license: 'No explicit root license', policy: 'Link only — no redistribution' },
  { name: 'MichaelCade/90DaysOfDevOps', url: 'https://github.com/MichaelCade/90DaysOfDevOps', topics: '90-day structured DevOps beginner journey', license: 'CC BY-NC-SA 4.0', policy: 'Link + Attribute' },
  { name: 'NotHarshhaa/into-the-devops', url: 'https://github.com/NotHarshhaa/into-the-devops', topics: 'Roadmaps, notes & community DevOps guides', license: 'MIT License', policy: 'Link + Attribute' },
  { name: 'kelseyhightower/kubernetes-the-hard-way', url: 'https://github.com/kelseyhightower/kubernetes-the-hard-way', topics: 'Deep K8s internals & control plane from scratch', license: 'CC BY-NC-SA 4.0', policy: 'Link + Attribute' },
  { name: 'crypticani/the-devops-handbook', url: 'https://github.com/crypticani/the-devops-handbook', topics: 'Curriculum & reading roadmap', license: 'No explicit root license', policy: 'Link only — no redistribution' },
  { name: 'labex-labs/learn-devops-engineer', url: 'https://github.com/labex-labs/learn-devops-engineer', topics: 'Roadmap & interactive lab index', license: 'Platform terms apply', policy: 'Link only' },
];

export const OFFICIAL_PORTALS = [
  { name: 'Kubernetes Official Tutorials', url: 'https://kubernetes.io/docs/tutorials/' },
  { name: 'Microsoft Learn (Azure / AKS / AI)', url: 'https://learn.microsoft.com/en-us/training/' },
  { name: 'AWS Skill Builder', url: 'https://skillbuilder.aws/' },
  { name: 'Google Cloud Skills Boost', url: 'https://www.cloudskillsboost.google/' },
  { name: 'HashiCorp Terraform Tutorials', url: 'https://developer.hashicorp.com/terraform/tutorials' },
  { name: 'Docker Official Get Started', url: 'https://docs.docker.com/get-started/' },
  { name: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/' },
  { name: 'OpenTelemetry Official Docs', url: 'https://opentelemetry.io/docs/' },
];

export const GLOBAL_MARKETS = [
  { country: 'India', roleFocus: 'Azure/AKS, CI/CD, DevSecOps & GCC Platform Teams', visaUrl: 'https://www.india.gov.in/' },
  { country: 'UAE', roleFocus: 'Cloud Migration, Enterprise FinTech & AI Platforms', visaUrl: 'https://icp.gov.ae/en/' },
  { country: 'Saudi Arabia', roleFocus: 'Large-scale Cloud Landing Zones & Sovereign Platforms', visaUrl: 'https://www.hrsd.gov.sa/en' },
  { country: 'Qatar', roleFocus: 'Enterprise Infrastructure, Security & Managed Cloud', visaUrl: 'https://portal.moi.gov.qa/' },
  { country: 'Germany', roleFocus: 'Kubernetes, Terraform, CNCF & Reliability Engineering', visaUrl: 'https://www.make-it-in-germany.com/en/visa-residence' },
  { country: 'Netherlands', roleFocus: 'Platform Engineering, SRE & FinTech Cloud', visaUrl: 'https://ind.nl/en/residence-permits/work' },
  { country: 'Poland', roleFocus: 'Cloud-Native Engineering, DevSecOps & CI/CD Hubs', visaUrl: 'https://www.gov.pl/web/uw-mazowiecki/en' },
  { country: 'Ireland', roleFocus: 'Hyperscale SaaS, Observability & Security Engineering', visaUrl: 'https://www.irishimmigration.ie/' },
  { country: 'UK', roleFocus: 'Regulated FinTech/Healthcare Cloud & Platform Eng', visaUrl: 'https://www.gov.uk/skilled-worker-visa' },
  { country: 'USA', roleFocus: 'HIPAA Cloud, Staff Platform Eng, SRE & AI Infra', visaUrl: 'https://www.uscis.gov/working-in-the-united-states' },
  { country: 'Canada', roleFocus: 'Cloud Infrastructure, DevSecOps & Distributed Systems', visaUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html' },
  { country: 'Singapore', roleFocus: 'Multi-Region HA, FinTech Security & Platform Teams', visaUrl: 'https://www.mom.gov.sg/passes-and-permits' },
  { country: 'Australia', roleFocus: 'Azure/AWS Modernization, Governance & SRE', visaUrl: 'https://immi.homeaffairs.gov.au/visas/working-in-australia' },
];

export const PROGRESSIVE_PROJECTS = [
  { tier: 'Beginner', title: 'Linux Server + Static Website + Bash Monitor', stack: 'Linux, Nginx, Git, Bash', outcome: 'Host a static site and write a disk/service check script.', linkedDocId: 'level-0-it-fundamentals__02-servers-internet-apis-databases' },
  { tier: 'Intermediate', title: 'Containerized API + CI/CD Pipeline + Terraform Base', stack: 'Docker, Jenkins / GHA, Terraform', outcome: 'Multi-stage non-root image built, scanned, and provisioned with IaC.', linkedDocId: 'labs__02-terraform-azure-aks-module-lab' },
  { tier: 'Advanced', title: 'AKS GitOps + Observability + Supply Chain Security', stack: 'AKS, Argo CD, Trivy, Cosign, Kyverno, OTel', outcome: 'Zero-trust cluster verifying signed images with drift recovery & metrics.', linkedDocId: '07-gitops-and-argocd__README' },
  { tier: 'Expert', title: 'HIPAA AI Platform with APIM AI Gateway & GPU AKS', stack: 'Azure AI Foundry, APIM, Private Link, FastAPI, Key Vault CSI', outcome: 'Production multi-region architecture with TPM quotas, PII redaction & DR.', linkedDocId: '15-system-design-and-architecture__hipaa-ai-platform-azure' },
];
