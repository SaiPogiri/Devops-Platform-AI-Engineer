# 17 — Wipro Healthcare Platform Deep Dive

> **Truthfulness Guardrail:** Every claim below comes directly from `/public/assets/aistudio/Sai_Pogiri_DevOps_Resume_31e6089a.pdf`. Never share client-confidential hostnames, IPs, credentials, or Protected Health Information (PHI). Items marked **`[VERIFY WITH USER]`** must be filled with your real memory before interviews.

---

## 1. Platform Overview
- **Employer:** Wipro Limited (Hyderabad, Telangana, India) · **May 2022 – Present**
- **Role Progression:** Project Engineer – DevOps (May 2022 – Dec 2025) → Senior DevOps Engineer (Jan 2026 – Present)
- **Client Domain:** US Healthcare — Medicare Advantage (Infocrossing)
- **Compliance Context:** HIPAA-regulated enterprise web applications
- **Scale:** **100+ microservices** across **5 environments** (Dev, QA, UAT, Pre-Prod, Production)
- **Team Leadership:** Lead **4 engineers** across sprint planning, design reviews, vendor/client coordination, and cross-functional releases
- **Recognition:** Infocrossing Unit Award (**2025 & 2026**)

---

## 2. Elevator Pitches (Rehearse Until Natural)

### 30-Second Introduction
> "I'm a Senior DevOps Engineer at Wipro with 4.5+ years of experience running Azure cloud platforms for a HIPAA-regulated US Healthcare Medicare Advantage engagement spanning 100+ microservices. I focus on AKS, Terraform, CI/CD, GitOps with Argo CD, DevSecOps, Azure APIM, and AI Foundry workloads on GPU-enabled AKS nodes, and I lead a 4-engineer delivery team focused on reliability, security compliance, and automation."

### 1-Minute Introduction
> "For the past 4.5+ years at Wipro, I've owned and modernized the Azure platform behind a HIPAA-regulated US Healthcare web application suite with 100+ microservices across Dev, QA, UAT, Pre-Prod, and Production. Early on, we built the team's multi-environment AKS platform with Terraform and migrated legacy WebSphere, Tomcat, and Windows workloads into containers. On the delivery side, I automated Jenkins pipelines for Java, Node, .NET, and Python apps, embedded SonarQube, Fortify, and Black Duck security gates, eliminated plaintext Kubernetes secrets using Key Vault CSI Driver and Workload Identity, and moved deployments to Argo CD GitOps—sustaining 99.9% weekly release reliability. More recently, I've executed zero-downtime migrations for Keycloak v14 to RHBK 26, Kafka ZooKeeper to KRaft, and Redis to Azure Cache for Redis, hosted Azure AI Foundry agentic workloads behind APIM and Keycloak, and now lead a 4-engineer team."

### 3-Minute Introduction Structure
1. **Business & Compliance Context (30s):** Medicare Advantage HIPAA-regulated apps where uptime, security, auditability, and predictable releases matter.
2. **Platform Foundation (45s):** Terraform-provisioned multi-env AKS, ACR, App Gateway, Ingress, HPA, Traffic Manager/Backup DR, modernization from on-prem WebSphere/Tomcat/Windows Services & Java 8 → 21 / Tomcat 10.
3. **Delivery & Security (45s):** Jenkins CI + SonarQube/Fortify/Black Duck → ACR → Argo CD GitOps (99.9% weekly prod reliability) + Key Vault CSI Driver + Workload Identity + RHBK 26 / Entra ID + Azure APIM JWT validation.
4. **Reliability, AI & Leadership (45s):** Prometheus/Grafana/Azure Monitor/App Insights/New Relic SLI-SLO alerting & RCA; AI Foundry + FastAPI on GPU AKS node pools; leading 4 engineers across sprints, reviews, and releases.
5. **Offer a branch (15s):** Ask which area they want to dive into (AKS architecture, migrations, GitOps/DevSecOps, AI hosting, or team leadership).

### 5-Minute Walkthrough Cue Points
Expand each 3-minute beat with **one concrete technical decision** and **one trade-off** (e.g., why pull-based Argo CD over Jenkins push; why Workload Identity over static service principal secrets; why KRaft removes ZooKeeper operational coupling; why APIM enforces JWT + rate limits before FastAPI/AI Foundry).

---

## 3. Reference Architecture Diagram (Generalized / Sanitized)

```mermaid
flowchart LR
  Users[Enterprise & Healthcare Users] --> TM[Azure Traffic Manager<br/>Multi-Region Failover]
  TM --> AGW[Azure Application Gateway<br/>TLS / Routing]
  AGW --> APIM[Azure APIM<br/>JWT Validation, Claims, Rate Limiting]
  APIM --> Ingress[AKS Ingress]

  subgraph AKS["AKS Cluster (Dev / QA / UAT / Pre-Prod / Prod)"]
    Ingress --> Apps[100+ Microservices<br/>Java 21 / Tomcat 10, Node.js, .NET, React]
    Ingress --> AIApps[FastAPI & Agentic AI Apps]
    AIApps --> GPUPool[GPU-Enabled AKS Node Pool<br/>Model Testing]
  end

  Apps --> Redis[Azure Cache for Redis]
  Apps --> Kafka[Apache Kafka<br/>KRaft Mode]
  Apps --> IAM[RHBK 26 / Keycloak & Entra ID<br/>SSO / OIDC / OAuth2 / RBAC]
  AIApps --> Foundry[Azure AI Foundry]

  AKS -. "Workload Identity + CSI Driver" .-> KV[Azure Key Vault]
  AKS --> Obs[Prometheus, Grafana, Azure Monitor,<br/>Log Analytics, App Insights, New Relic]
  Backup[Azure Backup] -.-> AKS

  subgraph Delivery["CI/CD & GitOps"]
    GH[GitHub<br/>Branch Protection & PR Policy] --> JK[Jenkins<br/>Maven / npm / MSBuild / Python]
    JK --> Sec[SonarQube · Fortify · Black Duck]
    Sec --> ACR[Azure Container Registry]
    ACR --> Argo[Argo CD GitOps<br/>Auto-Sync, Drift Detection, Rollback]
    Argo --> AKS
  end
```

---

## 4. Deep-Dive Walkthrough Checklists

### A. Zero-Downtime Migrations (High-Value Interview Topics)
| Migration | Core Technical Shift | Interview Talking Points | Verify With User |
| :--- | :--- | :--- | :--- |
| **Keycloak v14 → RHBK 26** | Legacy WildFly distribution → Quarkus-based Red Hat Build of Keycloak 26 | Realm/client export-import differences, DB schema migration, theme/SPI compatibility, token issuer/JWKS continuity, parallel stack validation & cutover | `[VERIFY WITH USER]` Exact DB engine, cutover DNS/routing strategy, downtime window (if any) |
| **Kafka ZooKeeper → KRaft** | External ZooKeeper quorum → Kafka-managed Raft metadata quorum | Bridge/migration mode steps, metadata quorum health, controller vs broker separation, consumer lag monitoring, rollback boundary | `[VERIFY WITH USER]` Broker count, Kafka version target, whether self-managed on VMs or K8s |
| **On-Prem Redis → Azure Cache for Redis** | Self-hosted instance → managed Azure PaaS Redis | TLS port & auth transition, key/TTL behavior, connection pooling, DNS/Key Vault endpoint swap, latency check, rollback plan | `[VERIFY WITH USER]` Tier (Standard/Premium), data replication vs cache-warm strategy |
| **Java 8 → Java 21 / Tomcat 10** | Legacy runtime → LTS Java 21 + Jakarta EE (`javax.*` → `jakarta.*`) | Dependency audit, GC/memory sizing in containers, Tomcat 10 migration, regression testing across Dev→UAT, container base image hardening | `[VERIFY WITH USER]` Build tool plugins updated, biggest breaking dependency |

### B. CI/CD & GitOps Walkthrough
1. Developer opens PR on GitHub → branch protection & PR review policies enforced.
2. Jenkins pipeline builds (`Maven`, `npm`, `MSBuild`, or `Python`), runs static/composition scans (**SonarQube**, **Fortify**, **Black Duck**).
3. Container image built, tagged immutably, pushed to **ACR**.
4. GitOps repo manifest updated (image tag) → **Argo CD** detects drift, syncs declaratively to target env, verifies health, supports fast Git revert/rollback.
5. Sustains **99.9% weekly production release reliability**.

> `[VERIFY WITH USER]` Confirm exact image tagging scheme (Git SHA vs SemVer), Jenkins agent topology, and how promotion flows from Dev → QA → UAT → Pre-Prod → Prod (separate branches vs folders vs overlays).

### C. Security & HIPAA Controls Walkthrough
- **Eliminated plaintext K8s secrets** using **Azure Key Vault + Secrets Store CSI Driver + Workload Identity** (OIDC federation, passwordless pod-to-Azure auth).
- **API Edge Security:** Azure APIM enforces JWT validation, claims verification, rate limiting, and secure routing before hitting Spring Boot / React / FastAPI backends.
- **Identity:** Keycloak/RHBK, Active Directory, and Entra ID / Azure AD (SSO, Email OTP, RBAC).
- **Pipeline Gates:** SonarQube (SAST), Fortify (SAST), Black Duck (SCA) integrated before release promotion.
- **Source Governance:** GitHub organization access controls, branch protection, PR policies.

> `[VERIFY WITH USER]` Confirm how audit logs and compliance evidence are retained for HIPAA reviews (e.g., Log Analytics retention period, Key Vault diagnostic logs).

### D. AI Platform & APIM Walkthrough
- Provisioned and monitored **GPU-enabled AKS node pools** for AI model testing.
- Deployed **Azure AI Foundry** models and **agentic workloads** with **FastAPI** integrations behind **APIM + Keycloak auth**.
- Containerized and adapted externally developed agentic AI apps using **GitHub Copilot** to meet enterprise security and hosting standards.

> `[VERIFY WITH USER]` Confirm exact GPU VM SKU, whether node pool autoscaled to zero when idle, and whether Azure AI Search was deployed in production or POC.

---

## 5. Difficult Interview Counter-Questions to Practice

1. *"If Argo CD auto-sync is enabled, what prevents a broken image or bad config from immediately hitting Production?"*
2. *"Why did you run both SonarQube and Fortify? Don't they overlap?"*
3. *"How did you verify zero data loss or dropped sessions during the Keycloak v14 → RHBK 26 cutover?"*
4. *"With 100+ microservices on AKS, how did you structure Terraform state so one bad apply didn't blast all environments?"*
5. *"What happens if Azure Key Vault is briefly unreachable when a pod restarts while using the Secrets Store CSI Driver?"*
6. *"Walk me through resolving a disagreement between one of the 4 engineers on your team and a security/application stakeholder during a release freeze."*
7. *"How would you redesign this platform today using OpenTelemetry, Gateway API, and Trivy/Kyverno?"*

---

## 6. Official References
- AKS Baseline: https://learn.microsoft.com/en-us/azure/architecture/reference-architectures/containers/aks/baseline-aks
- AKS Workload Identity: https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview
- Red Hat Build of Keycloak: https://docs.redhat.com/en/documentation/red_hat_build_of_keycloak/
- Apache Kafka KRaft: https://kafka.apache.org/documentation/
- HHS HIPAA Security Rule: https://www.hhs.gov/hipaa/for-professionals/security/index.html
