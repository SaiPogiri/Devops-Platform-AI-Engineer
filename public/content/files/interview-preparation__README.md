# Global DevOps & Cloud Engineering Knowledge Base (`interview-preparation/`)

> **Single Source of Truth for Status:** Do **not** maintain manual status labels here. Always read **[`../CONTENT-STATUS.md`](../CONTENT-STATUS.md)** (auto-generated from `curriculum-manifest.json`) and **[`../AUDIT-REPORT.md`](../AUDIT-REPORT.md)**.
>
> **All Notes & Q&A in One Browsable Folder:** Open **[`../study-notes/README.md`](../study-notes/README.md)** to read every lesson (sorted L0–L6), all simulator Q&A, all quizzes & answer keys, labs + all companion executable configs, cheat sheets, glossary, and audit docs in one single folder.

**Owner:** Pogiri Sai Venkata Narasimha Rao  
**Profile:** Senior DevOps Engineer | DevSecOps | Azure Cloud & AI Platform Engineer (4.5+ years)

---

## Governance & Audit
- **[Phase 1 Engineering Audit (Authoritative Baseline)](../PHASE-1-ENGINEERING-AUDIT.md)**
- [Complete Consistency & Functionality Audit Report (Earlier Snapshot)](../AUDIT-REPORT.md)
- [Authoritative Content Status Tracker (Auto-Generated)](../CONTENT-STATUS.md)
- [Reconciled Feature Status](../FEATURE-STATUS.md)
- [Content Gap Analysis](../CONTENT-GAP-ANALYSIS.md)
- [Repository Audit Report (Initial)](../00-REPOSITORY-AUDIT.md)
- [Official Source Index](../SOURCE-INDEX.md)
- [Quality Standard (20-Part Template)](../QUALITY-STANDARD.md)
- [Open-Source Resources & License Audit](../OPEN-SOURCE-RESOURCES.md)
- [Third-Party Licenses](../THIRD-PARTY-LICENSES.md)

---

## Complete Module Directory (All 31 Folders)

### Beginner Entry (Levels L0–L1)
- **[Level 0 — Computer & IT Fundamentals](./level-0-it-fundamentals/01-computers-os-and-apps.md)** (`01`, `02`, `03`)
- **[Level 1 — Technical Foundations](./level-1-foundations/01-git-and-github-from-zero.md)** (`01`, `02`, `03`)
- **[00 — Start Here & Roadmap](./00-start-here/README.md)** *(8 documents; contains `[VERIFY WITH USER]` prompts)*
- **[01 — Linux & Operating Systems](./01-linux-and-os/README.md)**
- **[02 — Networking](./02-networking/README.md)**
- **[12 — Programming & Automation](./12-programming-and-automation/README.md)** *(+ Bash, PowerShell, Python scripts)*
- **[Cheat Sheets](./cheat-sheets/README.md)**
- **[Plain-English Glossary](./glossary/README.md)**

### Core DevOps & Cloud (Levels L2–L3)
- **[03 — Azure Cloud](./03-azure-cloud/README.md)**
- **[04 — Kubernetes, Docker & AKS](./04-kubernetes-and-containers/README.md)** *(Docker from Zero, AKS troubleshooting, [Gateway API & Cilium/eBPF](./04-kubernetes-and-containers/gateway-api-and-cilium-ebpf.md), [KEDA Autoscaling](./04-kubernetes-and-containers/keda-event-driven-autoscaling.md) + manifests)*
- **[05 — Infrastructure as Code](./05-infrastructure-as-code/README.md)** *(includes Terraform AKS pack & Ansible fundamentals)*
- **[06 — CI/CD Engineering](./06-cicd-engineering/README.md)** *(Jenkins, [Shared Libraries & Quality Gates](./06-cicd-engineering/jenkins-shared-libraries-and-quality-gates.md), Azure DevOps & GitLab CI)*
- **[07 — GitOps & Argo CD](./07-gitops-and-argocd/README.md)** *(+ AppProject/ApplicationSet YAML)*
- **[14 — AWS & GCP Platforms](./14-aws-and-gcp-platforms/README.md)** *(+ [EKS & GKE Deep Dive](./14-aws-and-gcp-platforms/eks-and-gke-deep-dive.md))*
- **[18 — Personal Projects (AI-Assisted Prototypes)](./18-personal-projects/spotin/README.md)** (`Spotin`, `Vochr`, `AquaV`)
- **[Hands-On Labs](./labs/01-aks-local-troubleshooting-lab.md)** (`01`–`09`, including free local failure-injection, Kyverno/OPA, Terraform Conftest/Trivy, Docker Postgres/Redis, K8s RBAC/Quota/LimitRange/NetworkPolicy, and OPA Gatekeeper/Rego testing labs)

### Advanced, Senior & Architect (Levels L4–L6)
- **[08 — DevSecOps & Cloud Security](./08-devsecops-and-security/README.md)** *(+ GitHub Actions OIDC, Kyverno, Defender)*
- **[09 — Identity & Access Management](./09-identity-and-access-management/README.md)**
- **[10 — API Management & Microservices](./10-api-management-and-microservices/README.md)** *(+ APIM AI Gateway XML & [Zero-Downtime Migrations: Keycloak, Kafka KRaft, Redis, Java 21](./10-api-management-and-microservices/zero-downtime-migrations-keycloak-kafka-redis-java.md))*
- **[11 — SRE & Observability](./11-sre-and-observability/README.md)**
- **[13 — AI Platform, GenAI & MLOps](./13-ai-platform-genai-mlops/README.md)** *(+ [vLLM, MCP Security & LLMOps Evals](./13-ai-platform-genai-mlops/vllm-mcp-security-and-llmops-evals.md))*
- **[15 — System Design & Architecture](./15-system-design-and-architecture/README.md)** *(+ HIPAA AI Platform Blueprint)*
- **[16 — Production Troubleshooting Playbooks](./16-production-troubleshooting/README.md)**
- **[22 — Production Troubleshooting University](./22-production-troubleshooting-university/01-linux-windows-and-networking-failures.md)** *(8 lessons: 11-part playbooks + `22.6` OOMKilled vs Memory Leak/cgroups, `22.7` JVM/Node.js/Python heap dumps & profiling, `22.8` Prometheus/Grafana lab)*
- **[23 — Policy & Governance University](./23-policy-and-governance-university/01-governance-model-and-kubernetes-native-controls.md)** *(6 lessons spanning 17 topics + 6 companion executable policy/test configs)*
- **[24 — Production Engineering Scenarios](./24-production-engineering-scenarios/01-k8s-and-platform-incidents.md)** *(12 end-to-end war-room incident scenarios)*
- **[17 — Wipro Healthcare Platform Deep Dive](./17-wipro-project-deep-dive/README.md)** *(+ 60s War Story Flashcards; contains `[VERIFY WITH USER]` prompts)*
- **[19 — Interview Question Bank](./19-interview-question-bank/README.md)**
- **[20 — Global Interview Preparation (13 Countries)](./20-global-interview-preparation/README.md)**
- **[21 — Career Growth & Future Technologies](./21-career-growth-and-future-tech/README.md)** *(+ [Platform Engineering: Crossplane, Backstage & FinOps](./21-career-growth-and-future-tech/platform-engineering-crossplane-backstage-finops.md))*
