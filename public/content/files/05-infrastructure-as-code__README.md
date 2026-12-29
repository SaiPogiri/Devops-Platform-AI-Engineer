# Terraform & Infrastructure as Code (Azure AKS Production Pack)

> **Status:** Reference architecture templates (`Needs Hands-On Validation` — never apply directly to production without `terraform plan` review, remote backend setup, and cost estimation).
>
> **CLOUD COST WARNING:** Creating AKS clusters, GPU node pools (`Standard_NC...`), Private Endpoints, and NAT Gateways provisions **billable resources** in Azure. Always test in an isolated subscription/resource group and run `terraform destroy` immediately after lab verification.

## Pack Contents (`terraform-aks-pack/`)

| File | Purpose |
| :--- | :--- |
| `main.tf` | Remote `azurerm` backend, provider `~> 4.0`, AKS cluster (system + user + tainted GPU node pool), Workload Identity, OIDC issuer, Key Vault Secrets Store CSI add-on, ACR pull RBAC |
| `network.tf` | Hub/spoke-ready VNet, AKS system/user/GPU/PE subnets, NSGs (`dynamic` rules), Private DNS Zones, Private Endpoints |
| `keyvault.tf` | RBAC-enabled Azure Key Vault (`purge_protection_enabled = true`), Private Endpoint, Key Vault Secrets Officer/User role assignments |
| `variables.tf` | Typed variables with validation blocks, `for_each` maps for node pools & NSG rules, common tagging via `merge()` |
| `outputs.tf` | Cluster ID, OIDC issuer URL, Key Vault ID, subnet IDs, ACR login server |
| `envs/dev.tfvars` | Cost-conscious Dev configuration (GPU scale-to-zero / `min_count = 0`) |
| `envs/prod.tfvars` | Resilient Prod configuration (multi-AZ, system + user + GPU autoscale, private cluster) |

## Key 2026 Terraform & AKS Best Practices

- **Azure CNI Overlay + Cilium** (replaces deprecated Kubenet) for IP efficiency at 100+ microservice scale.
- **Microsoft Entra Workload Identity** (`workload_identity_enabled = true` + `oidc_issuer_enabled = true`) replaces retired `aad-pod-identity`.
- **RBAC Key Vault (`enable_rbac_authorization = true`)** replaces legacy Access Policies.
- **Trivy IaC scanning** (`trivy config ./terraform-aks-pack`) replaces deprecated standalone `tfsec`.
- **Checkov validation**: `checkov -d ./terraform-aks-pack --framework terraform`.

## Essential Drift, Import & State Commands

```bash
# 1. Initialize with environment-specific remote backend key
terraform init \
  -backend-config="resource_group_name=<TFSTATE_RG>" \
  -backend-config="storage_account_name=<TFSTATE_SA>" \
  -backend-config="container_name=tfstate" \
  -backend-config="key=aks-prod.terraform.tfstate"

# 2. Validate, format, and static security scan (no Azure cost)
terraform fmt -recursive -check
terraform validate
trivy config ./terraform-aks-pack --severity HIGH,CRITICAL

# 3. Detect configuration drift against live Azure
terraform plan -detailed-exitcode -var-file="envs/prod.tfvars" -out=tfplan
# Exit code: 0 = no changes, 1 = error, 2 = drift / pending changes

# 4. Import an existing Azure resource into state (Terraform 1.5+ declarative import block recommended)
terraform import azurerm_resource_group.platform \
  "/subscriptions/<SUB_ID>/resourceGroups/<RG_NAME>"

# 5. Safe state inspection (never hand-edit .tfstate JSON)
terraform state list
terraform state show azurerm_kubernetes_cluster.aks
```

## Official References
- Terraform AzureRM Provider Docs: https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs
- AKS Workload Identity: https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview
- AKS GPU Node Pools: https://learn.microsoft.com/en-us/azure/aks/gpu-cluster
- Trivy IaC Scanning: https://trivy.dev/
