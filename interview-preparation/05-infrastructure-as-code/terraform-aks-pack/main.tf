terraform {
  required_version = ">= 1.7.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }

  # Remote state stored in Azure Storage (configure values via -backend-config in CI/CD)
  backend "azurerm" {}
}

provider "azurerm" {
  features {
    key_vault {
      purge_soft_delete_on_destroy    = false
      recover_soft_deleted_key_vaults = true
    }
  }
}

locals {
  name_prefix = "${var.project}-${var.environment}-${var.location_short}"
  common_tags = merge(
    {
      Project     = var.project
      Environment = var.environment
      ManagedBy   = "Terraform"
      Compliance  = "HIPAA"
    },
    var.extra_tags
  )
}

resource "azurerm_resource_group" "platform" {
  name     = "rg-${local.name_prefix}"
  location = var.location
  tags     = local.common_tags
}

resource "azurerm_log_analytics_workspace" "aks" {
  name                = "law-${local.name_prefix}"
  location            = azurerm_resource_group.platform.location
  resource_group_name = azurerm_resource_group.platform.name
  sku                 = "PerGB2018"
  retention_in_days   = var.log_retention_days
  tags                = local.common_tags
}

resource "azurerm_container_registry" "acr" {
  name                          = replace("acr${var.project}${var.environment}${var.location_short}", "-", "")
  resource_group_name           = azurerm_resource_group.platform.name
  location                      = azurerm_resource_group.platform.location
  sku                           = var.environment == "prod" ? "Premium" : "Standard"
  admin_enabled                 = false
  public_network_access_enabled = var.environment == "prod" ? false : true
  tags                          = local.common_tags
}

resource "azurerm_user_assigned_identity" "aks_control_plane" {
  name                = "id-aks-cp-${local.name_prefix}"
  resource_group_name = azurerm_resource_group.platform.name
  location            = azurerm_resource_group.platform.location
  tags                = local.common_tags
}

resource "azurerm_kubernetes_cluster" "aks" {
  name                              = "aks-${local.name_prefix}"
  location                          = azurerm_resource_group.platform.location
  resource_group_name               = azurerm_resource_group.platform.name
  dns_prefix                        = "aks-${local.name_prefix}"
  kubernetes_version                = var.kubernetes_version
  sku_tier                          = var.environment == "prod" ? "Standard" : "Free"
  private_cluster_enabled           = var.enable_private_cluster
  oidc_issuer_enabled               = true
  workload_identity_enabled         = true
  role_based_access_control_enabled = true

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.aks_control_plane.id]
  }

  default_node_pool {
    name                        = "system"
    vm_size                     = var.system_node_vm_size
    vnet_subnet_id              = azurerm_subnet.subnets["aks_system"].id
    auto_scaling_enabled        = true
    min_count                   = var.system_node_min
    max_count                   = var.system_node_max
    os_disk_size_gb             = 128
    os_disk_type                = "Ephemeral"
    only_critical_addons_enabled = true
    zones                       = var.availability_zones
    node_labels                 = { "node-role" = "system" }
    tags                        = local.common_tags
  }

  network_profile {
    network_plugin      = "azure"
    network_plugin_mode = "overlay"
    network_data_plane  = "cilium"
    network_policy      = "cilium"
    service_cidr        = "10.240.0.0/16"
    dns_service_ip      = "10.240.0.10"
  }

  key_vault_secrets_provider {
    secret_rotation_enabled  = true
    secret_rotation_interval = "2m"
  }

  oms_agent {
    log_analytics_workspace_id = azurerm_log_analytics_workspace.aks.id
  }

  tags = local.common_tags
}

# Dynamic user + tainted GPU node pools via for_each
resource "azurerm_kubernetes_cluster_node_pool" "extra" {
  for_each = var.extra_node_pools

  name                  = each.key
  kubernetes_cluster_id = azurerm_kubernetes_cluster.aks.id
  vm_size               = each.value.vm_size
  vnet_subnet_id        = azurerm_subnet.subnets[each.value.subnet_key].id
  auto_scaling_enabled  = true
  min_count             = each.value.min_count
  max_count             = each.value.max_count
  os_disk_size_gb       = each.value.os_disk_size_gb
  zones                 = var.availability_zones
  node_labels           = each.value.labels
  node_taints           = each.value.taints
  tags                  = merge(local.common_tags, { Pool = each.key })
}

# Allow AKS kubelet identity to pull from ACR without admin passwords
resource "azurerm_role_assignment" "aks_acr_pull" {
  scope                = azurerm_container_registry.acr.id
  role_definition_name = "AcrPull"
  principal_id         = azurerm_kubernetes_cluster.aks.kubelet_identity[0].object_id
}
