# Lab 02 — Terraform Azure AKS Module & Drift Drill

**CLOUD COST WARNING:** Running `terraform apply` on Azure creates billable resources (AKS nodes, Load Balancer, Storage Account, ACR). Run `terraform fmt`, `validate`, `plan`, and `terraform test` locally at **zero cost**, and **ALWAYS run `terraform destroy`** immediately after any paid sandbox test.

## 1. Objective
Structure a reusable, blast-radius-isolated Terraform module for a multi-environment AKS platform with remote Azure Blob state locking and strict `for_each` patterns.

## 2. Prerequisites
- Terraform >= 1.7
- Azure CLI (`az login`) — only required if targeting a live sandbox subscription
- Never commit `.tfvars` secrets or `.tfstate` files to Git

## 3. Recommended Directory Layout
```text
terraform/
├── environments/
│   ├── dev/
│   │   ├── backend.tf
│   │   ├── main.tf
│   │   └── terraform.tfvars
│   └── prod/
│       ├── backend.tf
│       ├── main.tf
│       └── terraform.tfvars
└── modules/
    └── aks-platform/
        ├── main.tf
        ├── variables.tf
        └── outputs.tf
```

## 4. Configuration Examples (Placeholders Used)

```hcl
# backend.tf (separate state key per environment)
terraform {
  required_version = ">= 1.7.0"
  backend "azurerm" {
    resource_group_name  = "<TFSTATE_RG>"
    storage_account_name = "<TFSTATE_STORAGE_ACCOUNT>"
    container_name       = "tfstate"
    key                  = "aks-dev.terraform.tfstate"
    use_oidc             = true   # Passwordless GitHub Actions / Azure OIDC
  }
}
```

```hcl
# modules/aks-platform/main.tf (minimal hardened skeleton)
resource "azurerm_kubernetes_cluster" "this" {
  name                = var.cluster_name
  location            = var.location
  resource_group_name = var.resource_group_name
  dns_prefix          = var.cluster_name

  oidc_issuer_enabled       = true
  workload_identity_enabled = true

  default_node_pool {
    name                        = "system"
    vm_size                     = var.system_vm_size
    temporary_name_for_rotation = "sysrot"
    enable_auto_scaling         = true
    min_count                   = var.system_min_count
    max_count                   = var.system_max_count
    only_critical_addons_enabled = true
  }

  identity {
    type = "SystemAssigned"
  }

  network_profile {
    network_plugin      = "azure"
    network_plugin_mode = "overlay"
    load_balancer_sku   = "standard"
  }

  tags = var.tags
}
```

## 5. Validation Commands (Free / Offline)
```bash
terraform init -backend=false
terraform fmt -check -recursive
terraform validate
```

## 6. Drift Check & Cleanup (Paid Sandbox Only)
```bash
terraform plan -refresh-only
# When finished testing in a sandbox subscription:
terraform destroy
```

## 7. Security & Interview Notes
- Use `use_oidc = true` instead of static client secrets or storage account access keys.
- Enable **soft delete + blob versioning** on the remote state storage account before production use.
- Explain `temporary_name_for_rotation`: allows changing immutable default node pool settings (e.g., VM SKU) safely without rebuilding the entire AKS cluster.

## 8. Official Documentation
- Terraform AzureRM Provider: https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs
- Terraform Remote State (AzureRM): https://developer.hashicorp.com/terraform/language/backend/azurerm
