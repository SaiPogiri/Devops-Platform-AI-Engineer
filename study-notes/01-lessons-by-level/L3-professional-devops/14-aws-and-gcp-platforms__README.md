# AWS & Google Cloud (GCP) — Multi-Cloud Comparison

> **Level 3–4 · Prerequisites:** Azure Cloud fundamentals (`03-azure-cloud/`) · **Estimated Time:** 30 minutes

## Learning Objectives
1. Translate Azure concepts rapidly into **AWS** and **GCP** equivalents for multi-cloud interviews.
2. Compare **AKS vs. EKS vs. GKE** control plane, networking, and identity models.
3. Understand **cross-cloud networking & IAM design** (VNet/VPC peering, Workload Identity/IRSA, Private Link).
4. Understand **Terraform multi-cloud portability** (what transfers and what never does!).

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
| **Policy Guardrails** | Azure Policy | AWS SCPs + Config | GCP Organization Policies |
| **API Gateway** | APIM | API Gateway | Apigee |
| **Managed AI** | Azure AI Foundry | Amazon Bedrock | Vertex AI |

## 2. AKS vs. EKS vs. GKE (Quick Interview Comparison)
- **AKS:** Deepest Entra ID & Azure DevOps/Bicep/Key Vault integration; free control plane tier for dev/test; Azure CNI Overlay + Cilium.
- **EKS:** Massive AWS ecosystem; VPC CNI assigns real VPC IPs (watch subnet IP exhaustion or use Prefix Delegation!); separate charge for control plane.
- **GKE:** Strongest Autopilot managed-node UX and Kubernetes-native features (Google originated K8s); global VPC model.

| Dimension | AKS | EKS | GKE |
| :--- | :--- | :--- | :--- |
| **Networking Default** | Azure CNI Overlay (pod CIDR detached from VNet) | Amazon VPC CNI (pods consume real VPC IPs) | VPC-native Alias IPs (global VPC) |
| **Stateful Firewall Feel** | NSGs (attached to subnet/NIC) | Security Groups (stateful) + NACLs (stateless) | VPC Firewall Rules (hierarchical tags/SAs) |
| **Managed Add-On Identity** | Entra Workload Identity + Secret Store CSI | EKS Pod Identity / IRSA | GKE Workload Identity Federation |
| **Multi-Cluster Fleet** | Azure Kubernetes Fleet Manager | EKS Anywhere / Argo CD / Karmada | GKE Fleet / Anthos Config Management |

## 3. Terraform Multi-Cloud Reality Check
- **What IS portable:** Terraform workflow (`init/plan/apply`), remote locking, modules, state drift detection, variable validation, and policy-as-code (OPA/Checkov/Trivy).
- **What is NOT portable:** Provider resources (`azurerm_*` ≠ `aws_*` ≠ `google_*`). Write **standardized platform modules per cloud** rather than trying to hide clouds behind brittle lowest-common-denominator wrappers!

```hcl
# Example: Consistent interface across clouds (different providers underneath!)
variable "cluster_name" { type = string }
variable "environment"  { type = string }
variable "tags"         { type = map(string) }

# Azure AKS -> azurerm_kubernetes_cluster (uses tags)
# AWS EKS   -> aws_eks_cluster            (uses tags)
# GCP GKE   -> google_container_cluster   (uses resource_labels - lowercase only!)
```

```bash
# Multi-cloud CLI mental map: inspecting cluster contexts & IAM identity
az account show --output table        # Azure active subscription
aws sts get-caller-identity           # AWS active IAM principal / role
gcloud config list account project    # GCP active account & project

# Once kubeconfig is fetched, Kubernetes API commands are identical everywhere!
kubectl config get-contexts
kubectl get nodes -o wide
```

## 4. Common Multi-Cloud Mistakes & Troubleshooting

| Mistake | Why It Breaks | Correct Fix |
| :--- | :--- | :--- |
| Assuming GCP VPCs are regional like AWS/Azure | Creates unnecessary subnet routing assumptions | In GCP, **VPCs are global**; **subnets are regional** (one VPC can span multiple regions without peering). |
| Using Azure-style IP sizing on AWS EKS | Default VPC CNI exhausts small `/24` subnets with pod IPs fast | Size secondary CIDRs generously, enable **Prefix Delegation**, or use overlay networking where appropriate. |
| Copying AWS SG rules to Azure NSG / GCP labels | GCP labels forbid uppercase letters; Azure NSGs differ from SG attachment | Validate naming constraints and test cloud-specific deny/allow semantics explicitly. |
| Treating Kubernetes portability as "zero lock-in" | Ingress, CSI storage classes, IAM annotations, and load balancers still vary | Standardize app manifests via Helm/Kustomize overlays while keeping infra modules cloud-native. |
| Hardcoding long-lived IAM access keys in multi-cloud CI | Massive blast radius if a secret leaks | Use **OIDC federation** everywhere (GitHub Actions → Entra / AWS STS / GCP WIF). |

## 5. Practical Self-Check Exercises
1. **30-Second Translation Drill:** A senior interviewer asks: *"We are migrating an AKS app using Key Vault, Workload Identity, Private Endpoint, and Azure Policy to AWS — name the exact AWS replacements."* Answer from memory before scrolling up.
2. **EKS IP Exhaustion Scenario:** Explain why 50 pods on 2 small EKS nodes in a `/26` subnet suddenly fail with `failed to assign an IP address to container`, and give two architectural fixes.
3. **GCP Global VPC Check:** Compare how two subnets in `us-central1` and `europe-west1` communicate inside a single GCP VPC vs. two VNets in Azure East US and West Europe.
4. **Module Architecture Decision:** Would you build one giant `if var.cloud == "aws"` Terraform module or separate per-cloud modules sharing consistent variable contracts and policy tests? Defend your answer.

## 6. Official References
- AWS Documentation: https://docs.aws.amazon.com/
- Amazon EKS User Guide: https://docs.aws.amazon.com/eks/
- Google Cloud Docs & GKE: https://cloud.google.com/kubernetes-engine/docs
- Azure for AWS Professionals: https://learn.microsoft.com/en-us/azure/architecture/aws-professional/
- Azure for Google Cloud Professionals: https://learn.microsoft.com/en-us/azure/architecture/gcp-professional/
