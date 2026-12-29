# 60-Second "War Story" Interview Flashcards (Wipro Healthcare)

> **Honesty Rule:** Every card below is grounded strictly in Sai's resume. Unconfirmed exact metrics (cluster counts, exact MTTR delta, downtime numbers, team sprint velocity) are marked `[VERIFY WITH USER]` — **replace them with your own verified facts before interviews, never invent numbers.**

## Card 1 — Zero-Downtime Keycloak v14 → RHBK 26 Migration
- **Hook (10s):** Migrated legacy WildFly-based Keycloak v14 to Quarkus-based **Red Hat Build of Keycloak (RHBK 26)** for our HIPAA Medicare Advantage platform with zero planned downtime.
- **Action (30s):** Prepared parallel RHBK 26 deployment, audited realm exports and breaking Quarkus config/theme changes, validated OAuth2/OIDC tokens and APIM `validate-jwt` claims in QA/UAT, tested rollback paths, and cut over traffic cleanly behind routing controls.
- **Outcome (20s):** Modernized IAM onto a supported Quarkus runtime without disrupting active user sessions. `[VERIFY WITH USER: exact realm/client count & cutover window]`

## Card 2 — Kafka ZooKeeper → KRaft Migration
- **Hook (10s):** Executed a zero-downtime migration from legacy Apache Kafka ZooKeeper coordination to **KRaft mode**.
- **Action (30s):** Validated broker/client compatibility, stood up KRaft controller quorum metadata migration steps in lower environments first, monitored consumer lag and replication health continuously, and sequenced broker restarts carefully before retiring ZooKeeper.
- **Outcome (20s):** Simplified cluster operations and removed the ZooKeeper dependency ahead of Kafka 4.0 removal. `[VERIFY WITH USER: exact broker count & message throughput]`

## Card 3 — On-Prem Redis → Azure Cache for Redis
- **Hook (10s):** Migrated on-premises Redis workloads to **Azure Cache for Redis** as part of our platform modernization.
- **Action (30s):** Verified TLS/encryption requirements for HIPAA, configured Private Endpoint connectivity, benchmarked latency/memory sizing, updated secrets via **Key Vault + Secrets Store CSI Driver**, and coordinated staged cutover with rollback readiness.
- **Outcome (20s):** Reduced self-managed VM patching burden while keeping caching highly available inside Azure. `[VERIFY WITH USER: cache tier & memory size]`

## Card 4 — Java 8 → Java 21 & Tomcat 10 Modernization + Windows Jobs to AKS
- **Hook (10s):** Upgraded legacy Java 8 web applications to **Java 21 + Tomcat 10** and containerized Windows scheduled jobs onto **AKS**.
- **Action (30s):** Handled `javax.*` → `jakarta.*` migration coordination, updated Maven/CI pipelines with SonarQube, Fortify, and Black Duck gates, built multi-stage Docker images, tuned container requests/limits, and validated probes/Ingress routing across Dev/QA/UAT/Prod.
- **Outcome (20s):** Standardized runtime security posture and reduced legacy VM sprawl. `[VERIFY WITH USER: number of services upgraded]`

## Card 5 — Secretless AKS Security (Key Vault CSI + Workload Identity)
- **Hook (10s):** Eliminated plaintext credentials inside Kubernetes manifests across our AKS platform.
- **Action (30s):** Enabled OIDC issuer and **Microsoft Entra Workload Identity**, configured `SecretProviderClass` using the **Azure Key Vault Secrets Store CSI Driver** with auto-rotation, and enforced RBAC least privilege so pods only read their own secrets.
- **Outcome (20s):** Strengthened HIPAA audit readiness and removed manual secret rotation outages. `[VERIFY WITH USER: total namespaces/secrets onboarded]`

## Card 6 — GitOps Delivery with Argo CD (99.9% Deployment Reliability)
- **Hook (10s):** Implemented **Argo CD GitOps** with automated sync, rollback, and drift detection supporting weekly production releases across 100+ microservices (sustaining **99.9% deployment reliability** as stated in the resume).
- **Action (30s):** Decoupled Jenkins CI (build + SonarQube/Fortify/Black Duck gates) from CD by committing image tag bumps to GitOps overlays, giving us immutable release history, instant rollback, and immediate drift visibility.
- **Outcome (20s):** Eliminated manual `kubectl` release errors and reduced release stress for our 4-engineer delivery team. `[VERIFY WITH USER: exact calculation window behind 99.9%]`

## Card 7 — AI Platform & GPU-Enabled AKS (Azure AI Foundry + FastAPI)
- **Hook (10s):** Deployed **Azure AI Foundry** models and agentic **FastAPI** workloads behind **Azure APIM** and Keycloak authentication, including provisioned/monitored GPU-enabled AKS node pools for model testing.
- **Action (30s):** Adapted externally developed agentic AI apps to meet enterprise security/hosting standards (non-root containers, JWT validation, rate limiting, secrets in Key Vault, observability).
- **Outcome (20s):** Enabled safe enterprise AI experimentation without bypassing HIPAA security gates. `[VERIFY WITH USER: GPU SKU & whether workloads are pilot vs. prod]`

## Card 8 — Leading a 4-Engineer DevOps Team & Incident RCA
- **Hook (10s):** Lead a **4-engineer delivery team** across sprint planning, design reviews, vendor/client alignment, production releases, and incident response.
- **Action (30s):** Established SLI/SLO alerting across Prometheus, Grafana, Azure Monitor, App Insights, Log Analytics, and New Relic, and drove blameless postmortems (RCAs) turning recurring pod/network/memory/disk incidents into automated checks and runbooks.
- **Outcome (20s):** Improved cross-functional predictability and earned the **Infocrossing Unit Award (2025 & 2026)** for platform engineering, automation, and delivery impact. `[VERIFY WITH USER: specific MTTR baseline vs. current]`
