import heroCloudArchitecture from '../assets/images/hero_cloud_architecture_1798533456269.jpg';
import projectSpotinMedia from '../assets/images/project_spotin_media_1798533453659.jpg';
import projectVochrDeals from '../assets/images/project_vochr_deals_1798533454536.jpg';
import projectAquavWater from '../assets/images/project_aquav_water_1798533457190.jpg';

export const RESUME_PDF_PATH = '/assets/aistudio/Sai_Pogiri_DevOps_Resume_31e6089a.pdf';

export const PROFILE = {
  fullName: 'Pogiri Sai Venkata Narasimha Rao',
  wordmark: 'Sai Pogiri',
  roleHeadline: 'Senior DevOps, DevSecOps & AI Platform Engineer',
  subHeadline: 'Azure Cloud · Kubernetes (AKS) · GitOps · Regulated Healthcare Platforms',
  location: 'Visakhapatnam, India',
  workBase: 'Hyderabad, Telangana, India',
  phone: '+91 9177498044',
  email: 'pogirisai3012@gmail.com',
  linkedinUrl: 'https://linkedin.com/in/pogiri-sai',
  linkedinLabel: 'linkedin.com/in/pogiri-sai',
  portfolioUrl: 'https://saipogiri.github.io/sai-portfolio',
  portfolioLabel: 'saipogiri.github.io/sai-portfolio',
  heroImage: heroCloudArchitecture,
  summary:
    'Senior DevOps Engineer with 4.5+ years of experience building, securing, and operating Azure cloud platforms for a HIPAA-regulated US Healthcare (Medicare Advantage) web application platform spanning 100+ microservices. Strong hands-on ownership across AKS, Terraform, CI/CD, GitOps (Argo CD), DevSecOps, Azure APIM, AI Foundry workloads, observability, and disaster recovery. Leads a 4-engineer delivery team focused on reliability, security compliance, and automation, leveraging AI-assisted workflows to accelerate delivery.',
};

export interface MetricItem {
  value: string;
  label: string;
  context: string;
}

export const METRICS: MetricItem[] = [
  {
    value: '4.5+ yrs',
    label: 'Cloud & DevOps Experience',
    context: 'HIPAA-regulated US Healthcare platform',
  },
  {
    value: '100+',
    label: 'Microservices on AKS',
    context: 'Dev, QA, UAT, Pre-Prod, and Production',
  },
  {
    value: '99.9%',
    label: 'Deployment Reliability',
    context: 'Weekly production releases via Argo CD',
  },
  {
    value: '4 Engineers',
    label: 'Delivery Team Led',
    context: 'Sprint planning, reviews, and releases',
  },
];

export type ExperienceTrackId = 'all' | 'platform' | 'cicd' | 'ai-leadership';

export interface ExperienceTrack {
  id: Exclude<ExperienceTrackId, 'all'>;
  index: string;
  title: string;
  shortLabel: string;
  bullets: string[];
}

export const EXPERIENCE = {
  company: 'Wipro Limited',
  location: 'Hyderabad, Telangana, India',
  tenure: 'May 2022 – Present',
  client: 'US Healthcare — Medicare Advantage (Infocrossing)',
  compliance: 'HIPAA-Regulated Enterprise Web Applications',
  roles: [
    { title: 'Senior DevOps Engineer', period: 'Jan 2026 – Present' },
    { title: 'Project Engineer – DevOps', period: 'May 2022 – Dec 2025' },
  ],
  tracks: [
    {
      id: 'platform',
      index: '01',
      title: 'Platform Engineering, Cloud & Modernization',
      shortLabel: 'Cloud & AKS',
      bullets: [
        'Built the team’s Kubernetes platform on Azure; architected and scaled multi-environment AKS clusters with Terraform for 100+ microservices across Dev, QA, UAT, Pre-Prod, and Production.',
        'Led on-premises to AKS modernization of WebSphere, Tomcat, and Windows Services workloads using Docker and Kubernetes.',
        'Upgraded Java web applications to modern supported runtimes (including Java 8 to Java 21 / Tomcat 10) and containerized Windows scheduled jobs into AKS.',
        'Configured HPA, ingress routing, and cluster networking; resolved complex pod networking, memory, disk, and permission bottlenecks across Linux and Windows servers.',
        'Engineered multi-region failover and disaster recovery using Azure Traffic Manager and Azure Backup; optimized cloud spend via Azure Cost Management.',
        'Executed zero-downtime platform migrations including Keycloak v14 to Red Hat Build of Keycloak (RHBK 26), Kafka ZooKeeper to KRaft, and on-premises Redis to Azure Cache for Redis.',
      ],
    },
    {
      id: 'cicd',
      index: '02',
      title: 'CI/CD, DevSecOps & Site Reliability',
      shortLabel: 'CI/CD & SRE',
      bullets: [
        'Automated and optimized Jenkins pipelines for Maven, npm, MSBuild (.NET), and Python, reducing manual deployment effort and build times.',
        'Implemented Argo CD GitOps delivery with automated sync, rollback, and drift detection, sustaining 99.9% deployment reliability across weekly production releases.',
        'Integrated SonarQube, Fortify, and Black Duck security gates into CI/CD pipelines; recognized for upgrades that significantly lowered vulnerability exposure.',
        'Centralized Kubernetes secrets in Azure Key Vault using the Secrets Store CSI Driver and passwordless Workload Identity to eliminate plaintext credentials and support HIPAA compliance.',
        'Administered Keycloak/RHBK, Active Directory, and Entra ID / Azure AD (SSO, Email OTP, RBAC) across enterprise web services; governed GitHub org access, branch protection, and PR policies.',
        'Built observability dashboards and alerts with Prometheus, Grafana, Azure Monitor, Application Insights, Log Analytics, and New Relic; led incident response and structured RCA to lower MTTR via SLI/SLO alerting.',
      ],
    },
    {
      id: 'ai-leadership',
      index: '03',
      title: 'API Gateway, AI Platform & Team Leadership',
      shortLabel: 'AI & Leadership',
      bullets: [
        'Configured Azure APIM policies for JWT token validation, claims verification, rate limiting, and secure routing across Spring Boot, React, and microservice web applications.',
        'Deployed Azure AI Foundry models and agentic workloads with FastAPI integrations behind APIM and Keycloak authentication; provisioned and monitored GPU-enabled AKS node pools for AI model testing.',
        'Containerized and adapted externally developed agentic AI applications using GitHub Copilot to meet enterprise security and hosting requirements.',
        'Lead 4 engineers across sprint planning, design reviews, vendor/client stakeholder alignment, and cross-functional production releases.',
      ],
    },
  ] as ExperienceTrack[],
};

export interface SkillDomain {
  id: string;
  label: string;
  summary: string;
  items: string[];
}

export const SKILL_DOMAINS: SkillDomain[] = [
  {
    id: 'cloud',
    label: 'Cloud & Containers',
    summary: 'Multi-environment Azure foundations, container orchestration, and resilient ingress.',
    items: [
      'Microsoft Azure',
      'AKS',
      'ACR',
      'Virtual Machines',
      'Application Gateway',
      'Key Vault',
      'Traffic Manager',
      'Azure Backup',
      'Azure Cache for Redis',
      'Docker',
      'Kubernetes',
      'Helm',
      'HPA',
      'Ingress',
    ],
  },
  {
    id: 'iac',
    label: 'IaC & CI/CD',
    summary: 'Declarative infrastructure provisioning, GitOps delivery, and automated build pipelines.',
    items: [
      'Terraform',
      'ARM Templates',
      'Jenkins',
      'GitHub Actions',
      'Azure DevOps',
      'Argo CD (GitOps)',
      'Maven',
      'npm',
      'MSBuild',
      'Git',
      'GitHub',
    ],
  },
  {
    id: 'security',
    label: 'DevSecOps & Identity',
    summary: 'Automated security gates, passwordless identity, and HIPAA compliance controls.',
    items: [
      'SonarQube (SAST)',
      'Fortify',
      'Black Duck (SCA)',
      'Azure APIM (JWT Validation, Rate Limiting)',
      'Secrets Store CSI Driver',
      'Workload Identity',
      'Keycloak (RHBK)',
      'Entra ID / Azure AD',
      'OAuth2',
      'OIDC',
      'SSO',
      'RBAC',
      'HIPAA Controls',
    ],
  },
  {
    id: 'observability',
    label: 'Observability & SRE',
    summary: 'SLI/SLO-driven alerting, incident response, structured RCA, and disaster recovery.',
    items: [
      'Prometheus',
      'Grafana',
      'Azure Monitor',
      'Log Analytics',
      'Application Insights',
      'New Relic',
      'SLI/SLO Alerting',
      'Incident Response',
      'Root Cause Analysis (RCA)',
      'Disaster Recovery',
    ],
  },
  {
    id: 'ai',
    label: 'AI Platform & Automation',
    summary: 'GPU-backed AKS serving, enterprise AI gateway integration, and scripting.',
    items: [
      'Azure AI Foundry',
      'Azure AI Search',
      'FastAPI',
      'GPU-enabled AKS',
      'GitHub Copilot',
      'Google GenAI',
      'Bash',
      'PowerShell',
      'Python',
      'Groovy',
    ],
  },
  {
    id: 'systems',
    label: 'Systems & Runtimes',
    summary: 'Production operating systems, application servers, messaging, and caching layers.',
    items: [
      'Linux (Ubuntu/CentOS)',
      'Windows Server',
      'Java',
      'Tomcat',
      'Node.js',
      '.NET',
      'Redis',
      'Apache Kafka',
    ],
  },
];

export interface ProjectHighlight {
  heading: string;
  detail: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  availability: string;
  repoVisibility: string;
  liveUrl: string;
  liveLabel: string;
  githubUrl?: string;
  githubLabel?: string;
  extraNote?: string;
  image: string;
  imageAlt: string;
  overview: string;
  roleNote: string;
  highlights: ProjectHighlight[];
  stack: string[];
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'spotin',
    title: 'Spotin',
    subtitle: 'Movies, Live Sports & Local Events in One App',
    availability: 'Open-Source · Web PWA + Native Android',
    repoVisibility: 'Public GitHub',
    liveUrl: 'https://spotin.spotinmyapps.workers.dev',
    liveLabel: 'spotin.spotinmyapps.workers.dev',
    githubUrl: 'https://github.com/SaiPogiri/spotin',
    githubLabel: 'SaiPogiri/spotin',
    image: projectSpotinMedia,
    imageAlt: 'Minimalist slate smartphone beside a steel dial and glass prism casting soft blue light',
    overview:
      'Checking OTT releases, live matches, anime schedules, and nearby events in India usually means bouncing between five apps. My idea and guidance put it all in one free-tier Web & Android app with Appwrite TablesDB (code written by AI).',
    roleNote: 'Idea, guidance, integration decisions, DevOps/CI-CD setup, security basics, and phone testing.',
    highlights: [
      {
        heading: 'CI/CD & automation',
        detail:
          '7 pinned GitHub Actions workflows — PR checks in ci.yml (12 passing node:test tests across 5 suites), Worker deploys, R8 Android APK releases, 2-hour feed sync with DB cleanup, Appwrite schema/permission sync, and a smoke test. Dependabot is turned off to avoid noisy PRs.',
      },
      {
        heading: 'Worker, AI & Android',
        detail:
          'Static files and /api/* consolidated into one Cloudflare Worker (web/src/worker.ts) with a Workers AI helper, rate limits, and an offline fallback. Native Kotlin app enables R8 shrinking, Keystore AES-256-GCM token encryption, and HTTPS App Links.',
      },
      {
        heading: 'Security & reliability',
        detail:
          'Strict CSP and security headers on every response, public-only client keys, IST date handling for feeds, startup caching, and automatic HTTP retries when public feeds hiccup.',
      },
    ],
    stack: [
      'React 19',
      'TypeScript',
      'Vite 8',
      'Kotlin 2.0',
      'Jetpack Compose',
      'Cloudflare Workers AI',
      'Appwrite TablesDB',
      'Leaflet',
      'GitHub Actions',
    ],
  },
  {
    id: 'vochr',
    title: 'Vochr',
    subtitle: 'Coupon, Subscription & Local Deals Tracker',
    availability: 'Live Prototype · Private Repo',
    repoVisibility: 'Private Repo (available on request)',
    liveUrl: 'https://vochr-coupon-corner.vercel.app',
    liveLabel: 'vochr-coupon-corner.vercel.app',
    image: projectVochrDeals,
    imageAlt: 'Frosted acrylic geometric pass cards stacked beside a matte cobalt anodized marker on travertine stone',
    overview:
      'Web app and Android Capacitor prototype for tracking expiring gift cards, trials, and nearby Flash Drops (demo data across 36+ Vizag areas and 15 cities) on free tiers—AI-coded with my idea, guidance, and integration choices.',
    roleNote: 'Product idea, architecture choices, free-tier hosting & cron setup, privacy controls, and testing.',
    highlights: [
      {
        heading: 'Vochr Buddy (AI helper)',
        detail:
          'Reads live DB rows before answering, then tries Groq → Cloudflare Workers AI → OpenRouter → a simple offline fallback so it keeps working when free quotas run out (5s timeout, 20 req/min limit, 3-min cache).',
      },
      {
        heading: 'Privacy & anti-fraud',
        detail:
          'Keeps secret coupon codes in their own table, matches bank cards by issuer tag only (no card numbers or PINs), and adds optional Turnstile, honeypots, audit logs, 30s rotating QR passes, and a non-cash Coins ledger aligned with DPDP Act 2023.',
      },
      {
        heading: 'Hosting, CI/CD & tests',
        detail:
          'Runs on Vercel Hobby SSR with Supabase PostgreSQL (RLS) and a daily /api/keepalive cron so the free DB does not pause. Includes an Android APK workflow in GitHub Actions and 49/49 passing Vitest tests.',
      },
    ],
    stack: [
      'TanStack Start',
      'React 19',
      'TypeScript',
      'Tailwind CSS v4',
      'Supabase (PostgreSQL + RLS)',
      'Drizzle ORM',
      'Cloudflare Turnstile',
      'OpenStreetMap / OSRM',
      'Capacitor Android',
      'Vercel Cron',
      'GitHub Actions',
      'Vitest',
    ],
  },
  {
    id: 'aquav',
    title: 'AquaV',
    subtitle: 'Water Booking & Tanker Log for Vizag',
    availability: 'Product Ready (Local-First) · Next: DB Only',
    repoVisibility: 'Public GitHub + APK',
    liveUrl: 'https://saipogiri.github.io/vizag-aqua',
    liveLabel: 'saipogiri.github.io/vizag-aqua',
    githubUrl: 'https://github.com/SaiPogiri/Vizag-Aqua',
    githubLabel: 'SaiPogiri/Vizag-Aqua',
    extraNote: 'APK: vizag-aqua.apk (bundled inside Workbox PWA)',
    image: projectAquavWater,
    imageAlt: 'Clear water rippling inside a matte white ceramic and stainless vessel overlooking the coast',
    overview:
      'In Vizag, water supply and tanker distribution still rely on phone calls, unclear pricing, and paper gate logs. AquaV is a bilingual (EN/TE) Web and Android app for ordering, tanker logs, and rain info—AI-coded with my idea and guidance. Product is ready on-device; next step is connecting only a database on GitHub Pages.',
    roleNote: 'Concept, local-first data alignment across Web & Android, GitHub Actions APK pipeline, and phone testing.',
    highlights: [
      {
        heading: 'Same offline data on both apps',
        detail:
          'Identical JSON seed files (vizag_seed_v2.json, aqua_awareness_v1.json) feed Web IndexedDB (16 stores with v1 → v2 migration), Room SQLite (10 tables), DataStore, and SharedPreferences so Web and Android match before the database goes live.',
      },
      {
        heading: 'What it covers',
        detail:
          'Rs. 15 20L RO hub self-pickup, B2B bulk quotes, recurring subscriptions (deposit tracker, GST toggle), TDS/quality badges, simulated 4-digit Gate OTP, Apartment Sump & Tanker Mode (sump slider, CSV tanker ledger), Ward Pulse, GVMC fallback (1800 425 0009), Open-Meteo weather/ERA5, Leaflet/OSM (Web), and an offline EN/TE keyword helper (not an LLM).',
      },
      {
        heading: 'CI/CD & my role',
        detail:
          'GitHub Actions builds the unsigned Kotlin debug APK (no R8 yet), bundles vizag-aqua.apk inside the Workbox PWA (.apk skipped by SPA fallback), and deploys to GitHub Pages. Code is AI-generated; my role is idea, guidance, integrations, and phone testing.',
      },
    ],
    stack: [
      'React 19',
      'TypeScript 7',
      'Vite 8',
      'Tailwind CSS v4',
      'Kotlin 2.0',
      'Jetpack Compose',
      'Room SQLite',
      'DataStore',
      'WorkManager',
      'Leaflet/OSM',
      'Recharts',
      'Open-Meteo',
      'GitHub Actions',
    ],
  },
];

export const CERTIFICATIONS = [
  {
    title: 'Microsoft Certified: Azure Administrator Associate (AZ-104)',
    issuer: 'Microsoft',
    year: 'Active',
  },
  {
    title: 'Microsoft Certified: Azure Fundamentals (AZ-900)',
    issuer: 'Microsoft',
    year: 'Active',
  },
  {
    title: 'Google GenAI Skill Badges — Levels 1, 2 & 3',
    issuer: 'Google Cloud Generative AI & DevOps Learning Paths',
    year: 'Completed',
  },
  {
    title: 'Infocrossing Unit Award',
    issuer: 'Recognized for platform engineering, automation, and delivery impact',
    year: '2025 & 2026',
  },
];

export const EDUCATION = {
  degree: 'B.Tech in Mechanical Engineering',
  score: 'CGPA: 7.4',
  year: '2022',
  institution: 'Aditya Institute of Technology and Management (AITAM)',
  location: 'Tekkali, Andhra Pradesh, India',
};

export const LANGUAGES = [
  { name: 'English', proficiency: 'Professional' },
  { name: 'Telugu', proficiency: 'Native' },
  { name: 'Hindi', proficiency: 'Intermediate' },
];
