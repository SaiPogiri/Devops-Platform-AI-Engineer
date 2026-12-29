# 7-Phase Learning Roadmap (4.5+ Years → Senior / Lead / Architect)

Designed for a **working Senior DevOps Engineer** targeting **60–90 minutes on weekdays** and **2–3 hours on weekends**. Adjust pace around live interview loops.

---

## Phase Overview

| Phase | Focus Area | Duration | Primary Goal |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Strengthen Fundamentals (Linux, Networking, Git, HTTP/TLS) | 2 weeks | Never stumble in screening or deep troubleshooting rounds |
| **Phase 2** | Master Resume Core (Azure, AKS, Terraform, Jenkins/GHA, Argo CD) | 4 weeks | Answer every resume bullet to Level 4–5 depth + defend migrations |
| **Phase 3** | DevSecOps, Identity & Production Security | 2 weeks | Master OAuth2/OIDC/PKCE, Keycloak/RHBK 26, HIPAA, supply chain |
| **Phase 4** | SRE, Observability & Live Incident Scenarios | 2 weeks | Pass dedicated SRE rounds (SLIs/SLOs, error budgets, OTel, RCA) |
| **Phase 5** | Senior System Design, Leadership & Coding Drills | 3 weeks | Pass 60-min whiteboard design + Python automation + behavioral rounds |
| **Phase 6** | Multi-Cloud Expansion (AWS Core + GCP Literacy) | 2 weeks | Translate every Azure architecture cleanly to AWS & GCP |
| **Phase 7** | Platform Engineering & AI Platform Specialization | 3 weeks | Stand out for IDP, FinOps, and AI/MLOps platform roles |

---

## Detailed Weekly Plan

### Phase 1 — Fundamentals (Weeks 1–2)
- **Week 1 (Linux & OS):** Filesystem, permissions/ACLs, processes, signals, `systemd`, CPU/memory/I/O analysis (`vmstat`, `iostat`, `free`, `ps`, `ss`, `lsof`), OOM killer, Bash scripting with `set -euo pipefail`, Windows Services & PowerShell basics.
- **Week 2 (Networking & TLS):** TCP 3-way handshake, UDP vs TCP, CIDR/subnetting math, DNS resolution chain, HTTP/1.1 vs 2 vs 3, TLS handshake + cert renewal debugging (`openssl s_client`), NAT, reverse proxies, L4 vs L7 load balancing, WAF.
- **Daily Rhythm:** 30m concept read · 20m CLI drill · 15m verbal recall (answer 3 questions aloud without notes).
- **Lab:** Containerize a simple HTTP app locally and inspect its network namespace, open sockets, cgroup memory limit, and TLS cert chain.

### Phase 2 — Resume Core Mastery (Weeks 3–6)
- **Week 3 (Azure Cloud Architect View):** Management Groups → Landing Zones, Hub-and-Spoke, Private Link/DNS, App Gateway vs Front Door vs Traffic Manager, Key Vault, Backup/Site Recovery, Azure Cost Management, Well-Architected Framework.
- **Week 4 (Kubernetes & AKS Deep Dive):** Control plane internals, scheduling, probes, requests/limits, HPA/Cluster Autoscaler, Azure CNI vs Overlay vs Cilium, Workload Identity, CSI Secrets Store, GPU node pools, upgrade strategies, every Pod/Node failure mode.
- **Week 5 (Terraform & IaC):** Remote state & locking, modules, `for_each` vs `count`, lifecycle rules, drift detection, `import`/`moved`, `terraform test`, CI/CD plan/apply approvals, ARM & Bicep comparison.
- **Week 6 (CI/CD & Argo CD GitOps):** Jenkins declarative vs scripted + shared libraries, GitHub Actions reusable workflows + OIDC, Azure DevOps YAML, build optimization & caching, Argo CD sync waves/AppProjects/ApplicationSets/rollbacks, Helm vs Kustomize.
- **Checkpoint:** Run a full **Wipro Project Deep Dive mock** (30s → 5m pitch + 15 adversarial follow-ups).

### Phase 3 — DevSecOps & Identity (Weeks 7–8)
- **Week 7:** SAST (SonarQube/Fortify), SCA (Black Duck), container & IaC scanning (Trivy/Checkov), SBOM & Cosign signing, Kubernetes PSS/PSA & Kyverno, HIPAA Security Rule safeguards, audit logging.
- **Week 8:** Entra ID vs Active Directory vs Keycloak/RHBK 26, OAuth2 Auth Code + PKCE vs Client Credentials, JWT claims validation, JWKS rotation, Workload Identity OIDC federation, APIM policies, Keycloak v14 → RHBK 26 migration walkthrough.

### Phase 4 — SRE & Observability (Weeks 9–10)
- **Week 9:** Golden signals, RED/USE methods, SLIs/SLOs/SLAs, error budgets & burn-rate alerting, alert fatigue mitigation, blameless postmortems, RTO vs RPO math.
- **Week 10:** Prometheus TSDB/PromQL basics, Grafana dashboards, Alertmanager routing, Azure Monitor/Log Analytics/KQL, Application Insights, New Relic, **OpenTelemetry** (SDK, Collector, OTLP, trace correlation).
- **Lab:** Spin up a local `docker compose` stack with a FastAPI/Node app + OpenTelemetry Collector + Prometheus + Grafana (zero cloud cost).

### Phase 5 — System Design, Coding & Leadership (Weeks 11–13)
- **Week 11 (Python & Shell Drills):** 15 practical scripts — log parser, paginated REST API client with retry/backoff, JSON/YAML diff validator, disk/cert expiry checker, Kubernetes Pod restart auditor.
- **Week 12 (System Design):** Practice 6 core designs out loud on paper/Excalidraw: 100+ microservice AKS platform, secure CI/CD + GitOps platform, multi-region DR, zero-trust cloud landing zone, centralized observability, scalable Kafka/KRaft platform.
- **Week 13 (Mock Loops):** 2 timed scenario rounds + 1 leadership/behavioral loop (leading 4 engineers, resolving disagreements, stakeholder comms, release governance) + walkthrough of Spotin/Vochr/AquaV (honestly framed as AI-assisted).

### Phase 6 — Multi-Cloud (Weeks 14–15)
- **Week 14 (AWS Core):** IAM, VPC/Subnets/NAT/TGW, EC2/ALB/NLB, S3, EKS, ECR, Lambda, RDS, Route 53, Secrets Manager, CloudWatch/CloudTrail.
- **Week 15 (GCP + Comparisons):** GKE, Cloud Run, Artifact Registry, Secret Manager, Cloud IAM, AKS vs EKS vs GKE deep comparison, Terraform portability realities.

### Phase 7 — Platform Engineering & AI Infrastructure (Weeks 16–18)
- **Week 16:** Backstage (IDP concepts), Crossplane, Golden Paths, DORA metrics, FinOps unit economics.
- **Week 17:** LLM inference basics, tokens/KV cache, RAG + Azure AI Search, MCP & AI agents, prompt injection/guardrails, APIM AI Gateway policies.
- **Week 18:** GPU AKS scheduling, MLflow/model registry, CI/CD for AI (LLMOps), Azure AI Foundry vs AWS Bedrock vs Google Vertex AI.

---

## Ongoing Revision Cadence
- **Spaced Repetition:** Revisit missed questions in the **Interview Simulator** after **1 day, 3 days, 7 days, and 21 days**.
- **Weekly Output:** Resolve 1 `[VERIFY WITH USER]` item, complete 1 small lab, and refine 1 architecture diagram.
