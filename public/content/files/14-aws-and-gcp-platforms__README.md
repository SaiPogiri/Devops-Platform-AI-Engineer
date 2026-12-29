# AWS & Google Cloud (GCP) — Multi-Cloud Comparison

> **Level 3–4 · Prerequisites:** Azure Cloud fundamentals (`03-azure-cloud/`) · **Estimated Time:** 20 minutes

## Learning Objectives
1. Translate Azure concepts rapidly into **AWS** and **GCP** equivalents for multi-cloud interviews.
2. Compare **AKS vs. EKS vs. GKE** control plane, networking, and identity models.
3. Understand **Terraform multi-cloud portability** (what transfers and what never does!).

## 1. Azure ↔ AWS ↔ GCP Service Translation Table
| Concept | Microsoft Azure | AWS | Google Cloud (GCP) |
| :--- | :--- | :--- | :--- |
| **Org / Billing Scope** | Management Group → Subscription → Resource Group | Organizations → Accounts | Organization → Folders → Projects |
| **Virtual Network** | VNet + Subnets + NSG | VPC + Subnets + Security Groups / NACLs | VPC (global!) + Subnets + Firewall Rules |
| **Kubernetes** | **AKS** | **EKS** | **GKE** |
| **Container Registry** | ACR | ECR | Artifact Registry |
| **Pod Identity (OIDC)** | Entra Workload Identity | EKS Pod Identity / IRSA | GKE Workload Identity Federation |
| **Secrets Manager** | Key Vault | Secrets Manager / SSM Parameter Store | Secret Manager |
| **Object Storage** | Blob Storage | S3 | Cloud Storage (GCS) |
| **Private PaaS Link** | Private Link / Endpoint | AWS PrivateLink | Private Service Connect |
| **API Gateway** | APIM | API Gateway | Apigee |
| **Managed AI** | Azure AI Foundry | Amazon Bedrock | Vertex AI |

## 2. AKS vs. EKS vs. GKE (Quick Interview Comparison)
- **AKS:** Deepest Entra ID & Azure DevOps/Bicep/Key Vault integration; free control plane tier for dev/test; Azure CNI Overlay + Cilium.
- **EKS:** Massive AWS ecosystem; VPC CNI assigns real VPC IPs (watch subnet IP exhaustion or use Prefix Delegation!); separate charge for control plane.
- **GKE:** Strongest Autopilot managed-node UX and Kubernetes-native features (Google originated K8s); global VPC model.

## 3. Terraform Multi-Cloud Reality Check
- **What IS portable:** Terraform workflow (`init/plan/apply`), remote locking, modules, state drift detection, variable validation, and policy-as-code (OPA/Checkov/Trivy).
- **What is NOT portable:** Provider resources (`azurerm_*` ≠ `aws_*` ≠ `google_*`). Write **standardized platform modules per cloud** rather than trying to hide clouds behind brittle lowest-common-denominator wrappers!

## Official References
- AWS Documentation: https://docs.aws.amazon.com/
- Amazon EKS User Guide: https://docs.aws.amazon.com/eks/
- Google Cloud Docs & GKE: https://cloud.google.com/kubernetes-engine/docs
