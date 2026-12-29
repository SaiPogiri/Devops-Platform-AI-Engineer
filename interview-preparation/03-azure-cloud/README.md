# Microsoft Azure Cloud Architecture (Fundamentals to Architect)

> **Level 3–5 · Prerequisites:** Level 0–1 · **Estimated Time:** 38 minutes

## Learning Objectives
1. Map core Azure services to real production responsibilities (**Compute, Networking, Storage, Identity, AI, Backup/DR**).
2. Explain **Azure Landing Zones** and the **5 Well-Architected Framework pillars**.
3. Design **High Availability (HA)**, **Disaster Recovery (RPO/RTO)**, and **FinOps** cost controls.
4. Troubleshoot **Azure RBAC denials, subnet exhaustion, DR failover DNS traps, and runaway Log Analytics / GPU bills**.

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
- **Centralized vs. Decentralized Services:** Shared **Private DNS Zones**, **Firewall**, **Bastion**, and **ExpressRoute/VPN** live in the **Hub**; application teams deploy workloads inside isolated **Spoke** subscriptions with non-overlapping CIDRs.

## 3. Well-Architected Framework (5 Pillars)
1. **Reliability:** Availability Zones (`1, 2, 3`), multi-region DR, automated backups, tested failovers (**RPO** = max acceptable data loss; **RTO** = max acceptable downtime).
2. **Security:** Zero public PaaS endpoints, Entra Workload Identity, least-privilege RBAC, Defender for Cloud.
3. **Cost Optimization (FinOps):** Scale-to-zero GPU node pools in Dev, right-sizing VMs, Reserved Instances / Savings Plans, Log Analytics ingestion caps, lifecycle rules deleting stale ACR images & disks.
4. **Operational Excellence:** Terraform IaC, Argo CD GitOps, SLI/SLO alerts, automated runbooks.
5. **Performance Efficiency:** Autoscaling (HPA + Cluster Autoscaler / KEDA), Redis caching, ephemeral OS disks.

## 4. Disaster Recovery Backup Strategies (Cost vs. Speed)
| Strategy | Cost | Typical RTO / RPO | Azure Implementation Example |
| :--- | :--- | :--- | :--- |
| **Backup & Restore** | Lowest | Hours / Hours–Day | Azure Backup, Velero/AKS backup, GRS Blob snapshots |
| **Pilot Light** | Low–Med | Tens of min / Minutes | Geo-replicated DB + Terraform ready to spin up AKS |
| **Warm Standby** | Med–High | Minutes / Seconds–Min | Smaller secondary AKS always running + Traffic Manager/Front Door |
| **Active-Active Multi-Region** | Highest | Near-zero / Near-zero | Dual full AKS regions + Front Door + geo-distributed data tier |

## 5. Essential Azure Architecture Triage Commands
```bash
# Audit unattached Managed Disks burning monthly spend silently
az disk list --query "[?diskState=='Unattached'].{Name:name,RG:resourceGroup,SizeGB:diskSizeGb}" -o table

# Audit active role assignments at a subscription or RG scope
az role assignment list --resource-group <RG_NAME> --output table

# Check AKS node pools, VM SKUs, zones, and autoscaler bounds
az aks nodepool list --resource-group <RG_NAME> --cluster-name <AKS_NAME> \
  --query "[].{Name:name,Mode:mode,VM:vmSize,Min:minCount,Max:maxCount,Zones:availabilityZones}" -o table

# Preview Azure Policy non-compliant resources before remediation
az policy state list --filter "complianceState eq 'NonCompliant'" \
  --query "[].{Resource:resourceId,Policy:policyDefinitionName}" -o table
```

## 6. Common Mistakes & Troubleshooting Matrix

| Mistake / Symptom | Why It Happens | Fix / Prevention |
| :--- | :--- | :--- |
| **Non-prod & Prod in one Subscription** | Fast initial setup, zero blast-radius boundary | Split Subscriptions under Management Groups (`Platform`, `Prod`, `NonProd`). |
| **Log Analytics bill doubles overnight** | Debug-level container logs or verbose `ContainerLogV2` ingested unchecked | Set daily caps in non-prod, switch to `Basic Logs` where appropriate, and emit structured INFO/ERROR logs only. |
| **DR failover never actually tested** | Paper runbook assumes secondary AKS has matching quotas/secrets | Run **scheduled game-day failovers**; pre-verify regional vCPU/GPU quotas, Private DNS, and Key Vault replication. |
| **Orphaned PV disks & public IPs** | Deleting AKS/VMs without deleting attached disks/IPs | Automate monthly FinOps audit + Azure Policy enforcing required `Owner`/`CostCenter` tags. |
| **Data-plane `403` on Key Vault / Storage** | Team gave `Contributor` (control plane) instead of `Key Vault Secrets User` (data plane) | Use **Azure RBAC mode** and grant explicit least-privilege data-plane roles. |

## 7. High-Signal Interview Questions
1. **Q:** Why separate Subscriptions for Platform, Prod, and Non-Prod instead of putting everything in one Subscription?
   - **A:** Blast-radius containment, cleaner RBAC boundaries, independent billing/budgets, and avoiding Azure subscription API throttling/quota limits.
2. **Q:** How do you cut Azure spend safely without risking Production reliability?
   - **A:** Tag every resource, find orphaned disks/public IPs, right-size over-provisioned AKS requests using actual Prometheus metrics, shut down/scale-to-zero non-prod GPU & Dev clusters off-hours, and review Log Analytics ingestion volume.

## 8. Practical Self-Check Exercises
1. **RPO/RTO Match:** A Medicare claims portal requires `RPO ≤ 5 minutes` and `RTO ≤ 15 minutes` without paying double idle compute cost. Which of the 4 DR strategies fits best, and how do you handle DB replication + Traffic Manager TTL?
2. **RBAC vs Control Plane:** A pipeline fails reading a Key Vault secret with `ForbiddenByRbac`, even though its Managed Identity has `Contributor` on the Resource Group. Explain why and name the exact RBAC role needed.
3. **FinOps Audit:** Run (or trace) the `az disk list` command above and describe 3 safe quick wins you would pitch to a FinOps review after seeing 40% idle non-prod spend.
4. **Landing Zone Design:** Sketch Hub + Prod Spoke + Non-Prod Spoke with exact CIDR ranges (`10.x.0.0/16`) ensuring zero overlap for future VPN/ExpressRoute peering to on-prem.

> **Next Recommended Lesson:** [`Terraform AKS Production Pack`](../05-infrastructure-as-code/README.md) · [`Zero-Downtime Migrations`](../10-api-management-and-microservices/zero-downtime-migrations-keycloak-kafka-redis-java.md)

## 9. Official References
- Azure Cloud Adoption Framework (Landing Zones): https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ready/landing-zone/
- Azure Well-Architected Framework: https://learn.microsoft.com/en-us/azure/well-architected/
- Azure Cost Management & FinOps: https://learn.microsoft.com/en-us/azure/cost-management-billing/
- Azure Reliability & Multi-Region DR Guides: https://learn.microsoft.com/en-us/azure/reliability/
