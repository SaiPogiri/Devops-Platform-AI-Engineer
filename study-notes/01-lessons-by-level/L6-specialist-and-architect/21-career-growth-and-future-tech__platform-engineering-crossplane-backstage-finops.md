# Platform Engineering 2026: Crossplane, Backstage & Kubernetes FinOps

> **Level 6 — Staff, Lead & Architect · Prerequisites:** Terraform, Argo CD, Kubernetes, Azure Cloud · **Estimated Time:** 32 minutes
>
> **Why This Matters:** Senior/Staff DevOps roles increasingly shift from "running tickets and YAML" to **Internal Developer Platforms (IDPs)** — giving developers safe, self-service golden paths backed by policy, GitOps, and visible cloud unit economics (**FinOps**).

## Learning Objectives
1. Compare **Crossplane vs. Terraform** objectively — and know **when NOT to mix both** on the same resource!
2. Design a realistic **Backstage Golden Path** workflow for onboarding a new microservice across 100+ repos.
3. Implement **Kubernetes & AI FinOps** using **OpenCost**, right-sizing, Spot pools, and namespace chargeback.
4. Answer Staff/Architect trade-off questions on **platform adoption vs. over-engineering**.

## 1. Crossplane vs. Terraform (The Most Asked 2026 IaC Question)
| Dimension | Terraform / OpenTofu | Crossplane |
| :--- | :--- | :--- |
| **Execution Model** | One-shot CLI / CI pipeline (`plan → apply`) | Continuous Kubernetes **control-plane reconciliation loop** |
| **State Storage** | Remote state file (`.tfstate` in Storage/S3) | Kubernetes `etcd` (live CRDs + cloud API polling) |
| **Drift Correction** | Runs only when CI/scheduled drift job executes | Reconciles drift automatically continuously |
| **Best Fit** | Core foundational infra (VNets, landing zones, AKS clusters, IAM roots) | Self-service app-adjacent infra (DBs, buckets, queues) via GitOps CRDs |

```mermaid
flowchart LR
    TF[Terraform / OpenTofu<br/>Foundation Layer] --> Base[Hub/Spoke VNets · AKS · Key Vault<br/>IAM Boundaries · Private DNS]
    Dev[App Developer PR] --> Claim[Crossplane Claim CRD<br/>e.g., PostgresDatabaseClaim]
    Claim --> XP[Crossplane Composition<br/>Enforced Guardrails & Tags]
    XP --> Cloud[(Private Azure / AWS DB<br/>Drift Auto-Corrected)]
```

> **Critical Rule:** **Never let Terraform AND Crossplane manage the same cloud resource simultaneously** — they will infinitely overwrite each other! Clean enterprise split: **Terraform** builds the **platform foundation** (VPC/VNet, AKS, Crossplane itself), and **Crossplane** optionally provisions **app-scoped dependencies** behind approved Compositions.

## 2. Backstage & Golden Paths (Solving Microservice Sprawl)
When an organization grows past 50–100 microservices, developers drown asking *"Which base image? Which Jenkins template? Who owns `claims-router`? Where are its alerts?"*
- **Software Catalog:** Maps every service (`catalog-info.yaml`) to owning team, repo, runbook, SLOs, and on-call link.
- **Software Templates (Golden Paths):** Click **"Create FastAPI Service"** → scaffolds repo, hardened Dockerfile, pinned GitHub Actions/Jenkins config, Argo CD overlay, Kyverno-compliant K8s manifests, and Prometheus alert rules automatically!
- **When NOT to deploy Backstage:** If your company has < 15–20 developers and **zero dedicated platform engineer capacity** to maintain plugins, upgrades, and catalog freshness — a clean GitHub template repo + good README beats an abandoned Backstage server.

## 3. Kubernetes & GPU FinOps (`OpenCost` & Right-Sizing)
Cloud bills explode silently on Kubernetes because developers set huge `requests` *"just in case"* and forget non-prod resources.

```bash
# Quick reality check: Compare actual pod CPU/RAM usage vs requested resources
kubectl top pods -n prod-claims
kubectl describe nodes | grep -A 6 "Allocated resources"

# Spot/low-priority workloads: check node taints/labels before scheduling stateless jobs
kubectl get nodes -L kubernetes.azure.com/scalesetpriority,accelerator
```

**High-ROI FinOps Checklist (Safe Savings Without Risking Reliability):**
1. **Right-size `requests` using p95/p99 Prometheus history** (NOT peak guesswork!). Over-requested CPU wastes entire VM nodes silently.
2. **Use Spot / Low-Priority VMs** strictly for stateless batch jobs, CI build agents, and fault-tolerant dev workloads (never single-replica databases!).
3. **Scale non-prod AKS & GPU pools to `0` off-hours** (KEDA cron or Azure Automation schedule).
4. **Deploy OpenCost** to map cluster/namespace/label spend back to owning teams (**showback first, chargeback second**).
5. **Trim Log Analytics noise & stale ACR images** — verbose debug logs and unpruned 2 GB container tags routinely waste 20–40% of ancillary bills.

## 4. Common Mistakes & Troubleshooting Matrix

| Mistake | Real-World Failure | Fix |
| :--- | :--- | :--- |
| Managing AKS node pool in both Terraform & Crossplane | Perpetual configuration fighting / drift loop | Assign **strict single ownership** per resource boundary. |
| Rolling out Backstage without catalog ownership rules | Stale services, dead links, devs abandon portal in 60 days | Keep `catalog-info.yaml` inside app repos with automated PR checks & executive buy-in. |
| Running FinOps solely as "cut 30% now!" | Engineers turn off alerts or drop prod replicas dangerously | Track **cost per transaction / 1k requests** alongside SLO reliability metrics! |
| Setting `requests.memory == limits.memory` everywhere without measuring | Either wasted RAM or surprise OOMKills | Profile actual working set + heap headroom before locking `Guaranteed` QoS. |

## 5. Practical Self-Check Exercises
1. **Crossplane Debate:** Your team already manages 100% of Azure infra smoothly in Terraform. When *does* adding Crossplane add genuine value, and when is it resume-driven complexity?
2. **Golden Path Design:** List the 5 files a Backstage "New Microservice" template should generate so security (`non-root`, `Trivy`, `Kyverno`), GitOps (`Argo CD`), and observability work on Day 1.
3. **FinOps Diagnosis:** Cluster spend jumped 40% even though average CPU usage stayed at 22%. Explain how inflated `requests.cpu` + Cluster Autoscaler caused that bill — and your safe fix.
4. **Spot VM Safety:** Why should you **never** run a stateful single-instance Kafka broker or Redis primary on Azure Spot VMs?

## 6. Official References
- Crossplane Official Documentation: https://docs.crossplane.io/
- Backstage Official Documentation: https://backstage.io/docs/overview/what-is-backstage/
- OpenCost Documentation: https://www.opencost.io/docs/
- FinOps Foundation Framework: https://www.finops.org/framework/
- CNCF Platforms White Paper: https://tag-app-delivery.cncf.io/whitepapers/platforms/
