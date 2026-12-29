# Resume-to-Topic Mapping & Experience Classification

**Source of Truth:** `/public/assets/aistudio/Sai_Pogiri_DevOps_Resume_31e6089a.pdf`  
**Professional Role:** Senior DevOps Engineer (Jan 2026 – Present) / Project Engineer – DevOps (May 2022 – Dec 2025), **Wipro Limited**  
**Client Engagement:** US Healthcare — Medicare Advantage (Infocrossing), HIPAA-Regulated Enterprise Web Applications (100+ microservices)

## Experience Classification Legend
- **Hands-on implementation** — Built, configured, or scripted directly.
- **Administration & operations** — Operated, maintained, patched, governed, or supported.
- **Design & architecture** — Architected multi-environment layout, HA/DR, or migration design.
- **Troubleshooting** — Debugged production issues, bottlenecks, or incidents.
- **Team coordination** — Led engineers, sprints, design reviews, vendors, or releases.
- **Proposed improvement** — Logical next-step evolution to propose in interviews (not claimed as already built).
- **Learning required** — Adjacent skill needed for global senior/lead loops; not established on the resume.

---

## 1. Professional Experience (Wipro Limited)

| Technology / Domain | Classification(s) | Documented Resume Evidence | Module Link |
| :--- | :--- | :--- | :--- |
| **Microsoft Azure** | Hands-on · Design · Ops | Multi-env platform, VMs, App Gateway, Key Vault, Traffic Manager, Backup, Redis, Cost Management | `03-azure-cloud` |
| **AKS & Kubernetes** | Hands-on · Design · Ops · Troubleshooting | Built team's K8s platform on Azure; 100+ microservices across Dev/QA/UAT/Pre-Prod/Prod; HPA, Ingress, networking, GPU pools | `04-kubernetes-and-containers` |
| **ACR & Docker** | Hands-on · Ops | Containerized WebSphere, Tomcat, Windows Services & scheduled jobs | `04-kubernetes-and-containers` |
| **Terraform** | Hands-on · Design | Architected and scaled multi-environment AKS clusters with Terraform | `05-infrastructure-as-code` |
| **ARM Templates** | Hands-on · Ops | Listed under Core Skills (`IaC & CI/CD`) | `05-infrastructure-as-code` |
| **Bicep** | Learning required / Proposed | Not on resume; strong Azure IaC comparison topic | `05-infrastructure-as-code` |
| **Jenkins** | Hands-on · Ops | Automated and optimized pipelines for Maven, npm, MSBuild (.NET), Python | `06-cicd-engineering` |
| **GitHub Actions** | Hands-on (side projects + GitHub governance) | Used extensively in Spotin/Vochr/AquaV; confirm Wipro commercial usage `[VERIFY WITH USER]` | `06-cicd-engineering` |
| **Azure DevOps** | Hands-on / Ops `[VERIFY WITH USER]` | Listed in Core Skills; resume body emphasizes Jenkins + Argo CD | `06-cicd-engineering` |
| **Argo CD (GitOps)** | Hands-on · Design · Ops | Auto-sync, rollback, drift detection; 99.9% weekly prod release reliability | `07-gitops-and-argocd` |
| **SonarQube, Fortify, Black Duck** | Hands-on · Ops | Integrated SAST/SCA gates into CI/CD; lowered vulnerability exposure | `08-devsecops-and-security` |
| **Key Vault, CSI Driver, Workload Identity** | Hands-on · Design | Eliminated plaintext K8s secrets; passwordless auth for HIPAA | `08-devsecops-and-security` |
| **Keycloak v14 → RHBK 26** | Hands-on · Design · Ops | Zero-downtime migration + enterprise identity administration | `09-identity-and-access-management` |
| **Entra ID / Azure AD / AD** | Ops | SSO, Email OTP, RBAC across enterprise web services | `09-identity-and-access-management` |
| **GitHub Org Governance** | Ops · Team coordination | Access control, branch protection, PR policies | `06-cicd-engineering` |
| **Azure APIM** | Hands-on · Design | JWT validation, claims verification, rate limiting, secure routing | `10-api-management-and-microservices` |
| **Apache Kafka (ZooKeeper → KRaft)** | Hands-on · Design · Ops | Zero-downtime migration from ZooKeeper to KRaft | `10-api-management-and-microservices` |
| **Redis → Azure Cache for Redis** | Hands-on · Design · Ops | Zero-downtime migration from on-prem Redis | `10-api-management-and-microservices` |
| **Java 8 → 21 / Tomcat 10** | Hands-on · Ops | Runtime upgrades and modernization of Java web apps | `10-api-management-and-microservices` |
| **Azure Traffic Manager & Backup (DR)** | Design · Ops | Multi-region failover and disaster recovery | `03-azure-cloud` |
| **Prometheus, Grafana, Azure Monitor, Log Analytics, App Insights, New Relic** | Hands-on · Ops · Troubleshooting | Observability dashboards, SLI/SLO alerting, incident response, RCA, MTTR reduction | `11-sre-and-observability` |
| **OpenTelemetry** | Proposed improvement / Learning required | Not on resume; critical modern SRE standard | `11-sre-and-observability` |
| **Azure AI Foundry, FastAPI, GPU AKS** | Hands-on · Ops | Deployed AI Foundry & agentic workloads behind APIM + Keycloak; GPU node pools for model testing | `13-ai-platform-genai-mlops` |
| **Azure AI Search & Google GenAI** | Hands-on / Learning `[VERIFY WITH USER]` | Listed in Core Skills; confirm exact Wipro production use vs study | `13-ai-platform-genai-mlops` |
| **GitHub Copilot** | Hands-on | Containerized & adapted externally developed agentic AI apps | `13-ai-platform-genai-mlops` |
| **Linux (Ubuntu/CentOS) & Windows Server** | Ops · Troubleshooting | Resolved pod networking, memory, disk, and permission bottlenecks across both OSes | `01-linux-and-os` |
| **Bash, PowerShell, Python, Groovy** | Hands-on | Automation & pipeline scripting (verify depth of standalone Python scripts `[VERIFY WITH USER]`) | `12-programming-and-automation` |
| **Team Leadership (4 engineers)** | Team coordination | Sprint planning, design reviews, vendor/client stakeholders, releases | `17-wipro-project-deep-dive` |
| **AWS & GCP** | Learning required | Not on resume; essential for global multi-cloud market reach | `14-aws-and-gcp-platforms` |
| **Trivy, Checkov, Kyverno, OPA, Istio, Cilium, Crossplane, Backstage** | Learning required / Proposed | High-value differentiators for Senior/Staff Platform interviews | `21-career-growth-and-future-tech` |

---

## 2. Independent Prototypes (Strictly Separated From Employment)

> **Interview Framing Rule:** Always clarify that AI tools wrote the application code for Spotin, Vochr, and AquaV. Your direct ownership is product idea, architecture guidance, integration choices, DevOps/CI-CD setup, security basics, free-tier hosting decisions, and phone testing.

| Project | Type | Key DevOps / Platform Skills Demonstrated | Deep Dive |
| :--- | :--- | :--- | :--- |
| **Spotin** | Open-source Web PWA + Native Kotlin Android | 7 pinned GitHub Actions workflows, `node:test`, R8 APK release, Cloudflare Worker unifying static + `/api/*`, Workers AI fallback, strict CSP, Appwrite schema/permission sync | `18-personal-projects/spotin/README.md` |
| **Vochr** | Live prototype (private repo) | Vercel Hobby SSR + Supabase PostgreSQL (RLS) + daily keepalive cron, Drizzle ORM, DPDP Act 2023 privacy separation, multi-provider AI fallback chain, 49/49 Vitest tests, Android APK workflow | `18-personal-projects/vochr/README.md` |
| **AquaV** | Product-ready local-first (EN/TE) Web + Android | Dual-platform seed parity (`IndexedDB` 16 stores ↔ `Room SQLite` 10 tables), GitHub Actions APK build bundled into Workbox PWA on GitHub Pages | `18-personal-projects/aquav/README.md` |

---

## 3. Master `[VERIFY WITH USER]` Checklist

Before your next interview, write down your **exact truthful answers** to these details missing from the resume PDF:

1. `[VERIFY WITH USER]` Exact Azure regions used for Primary and DR failover.
2. `[VERIFY WITH USER]` Approximate node counts, VM SKU families (and GPU SKU), and cluster count across Dev / QA / UAT / Pre-Prod / Prod.
3. `[VERIFY WITH USER]` Azure CNI vs Azure CNI Overlay vs Kubenet — which networking plugin runs in your clusters?
4. `[VERIFY WITH USER]` Terraform remote backend layout (Azure Storage Account, state locking via lease, workspace vs directory-per-env, module repo structure).
5. `[VERIFY WITH USER]` Jenkins agent topology (static VMs, dynamic AKS agents, or Azure VMs?) and declarative vs scripted ratio.
6. `[VERIFY WITH USER]` Exact baseline and reduction figures for build time, MTTR, and cost optimization (never guess numbers in an interview!).
7. `[VERIFY WITH USER]` Your exact contribution in the Keycloak v14 → RHBK 26, Kafka ZooKeeper → KRaft, and Redis → Azure Cache migrations (cutover method, dual-write/replication, rollback plan).
8. `[VERIFY WITH USER]` Exact Azure DevOps & Azure AI Search usage in Wipro vs learning labs.
9. `[VERIFY WITH USER]` Issue dates for AZ-104 and AZ-900 certifications (for renewal tracking).
10. `[VERIFY WITH USER]` Whether you want to memorize one concrete, real P1/P2 incident timeline (sanitized of PHI/client identifiers!) for behavioral/SRE rounds.
