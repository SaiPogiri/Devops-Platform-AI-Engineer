# Microsoft Azure Cloud Architecture (Fundamentals to Architect)

> **Level 3–5 · Prerequisites:** Level 0–1 · **Estimated Time:** 24 minutes

## Learning Objectives
1. Map core Azure services to real production responsibilities (**Compute, Networking, Storage, Identity, AI, Backup/DR**).
2. Explain **Azure Landing Zones** and the **5 Well-Architected Framework pillars**.
3. Design **High Availability (HA)**, **Disaster Recovery (RPO/RTO)**, and **FinOps** cost controls.

## 1. Core Azure Building Blocks
| Domain | Core Azure Services | Real-World Role |
| :--- | :--- | :--- |
| **Hierarchy** | Tenant → Management Groups → Subscriptions → Resource Groups | Governance, RBAC scope, billing isolation |
| **Compute** | AKS, Virtual Machines, App Service, Functions, Container Apps | Running APIs, microservices, legacy Windows jobs |
| **Networking** | VNet, NSG, Application Gateway, Traffic Manager, Front Door, Private Link | Isolation, ingress, WAF, global failover |
| **Storage / Data** | Blob Storage, Managed Disks, Azure SQL, Cosmos DB, Cache for Redis | Durable state, backups, low-latency cache |
| **Security / IAM** | Entra ID, Key Vault, Defender for Cloud, Azure Policy | Zero-trust auth, CMK/secrets, guardrails |
| **Observability** | Azure Monitor, Log Analytics, Application Insights | Metrics, KQL logs, distributed traces |
| **AI Platform** | Azure AI Foundry, Azure AI Search, Document Intelligence | Secure enterprise LLMs & RAG |

## 2. Azure Landing Zone (Hub-Spoke)
```mermaid
flowchart TB
    MG[Management Group Hierarchy<br/>Platform · Landing Zones · Sandbox]
    Hub[Hub VNet<br/>Firewall · Bastion · VPN/ExpressRoute · Private DNS]
    Prod[Prod Spoke VNet<br/>Private AKS · Key Vault · Redis · AI Foundry]
    NonProd[Dev/QA/UAT Spoke VNet<br/>Shared Non-Prod Guardrails]

    MG --> Hub
    Hub <-->|VNet Peering| Prod
    Hub <-->|VNet Peering| NonProd
```
- **Governance:** Enforce **Azure Policy** (deny public storage, require HTTPS/TLS 1.2+, mandate tagging like `Environment`, `CostCenter`, `DataClass`).

## 3. Well-Architected Framework (5 Pillars)
1. **Reliability:** Availability Zones (`1, 2, 3`), multi-region DR, automated backups, tested failovers (**RPO** = max acceptable data loss; **RTO** = max acceptable downtime).
2. **Security:** Zero public PaaS endpoints, Entra Workload Identity, least-privilege RBAC, Defender for Cloud.
3. **Cost Optimization (FinOps):** Scale-to-zero GPU node pools in Dev, right-sizing VMs, Reserved Instances / Savings Plans, Log Analytics ingestion caps, lifecycle rules deleting stale ACR images & disks.
4. **Operational Excellence:** Terraform IaC, Argo CD GitOps, SLI/SLO alerts, automated runbooks.
5. **Performance Efficiency:** Autoscaling (HPA + Cluster Autoscaler / KEDA), Redis caching, ephemeral OS disks.

## 4. Disaster Recovery Backup Strategies (Cost vs. Speed)
- **Backup & Restore:** Lowest cost, highest RTO (hours). Good for non-critical dev/reporting.
- **Pilot Light:** Core DB replicated + infra defined in Terraform; compute scales up during failover.
- **Warm Standby:** Scaled-down secondary AKS running continuously; fast switch via Traffic Manager/Front Door.
- **Active-Active Multi-Region:** Highest cost, near-zero RTO (strict mission-critical SLAs).

## 5. High-Signal Interview Questions
1. **Q:** Why separate Subscriptions for Platform, Prod, and Non-Prod instead of putting everything in one Subscription?
   - **A:** Blast-radius containment, cleaner RBAC boundaries, independent billing/budgets, and avoiding Azure subscription API throttling/quota limits.
2. **Q:** How do you cut Azure spend safely without risking Production reliability?
   - **A:** Tag every resource, find orphaned disks/public IPs, right-size over-provisioned AKS requests using actual Prometheus metrics, shut down/scale-to-zero non-prod GPU & Dev clusters off-hours, and review Log Analytics ingestion volume.

> **Next Recommended Lesson:** [`Terraform AKS Production Pack`](../05-infrastructure-as-code/README.md)

## Official References
- Azure Cloud Adoption Framework (Landing Zones): https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ready/landing-zone/
- Azure Well-Architected Framework: https://learn.microsoft.com/en-us/azure/well-architected/
- Azure Cost Management: https://learn.microsoft.com/en-us/azure/cost-management-billing/
