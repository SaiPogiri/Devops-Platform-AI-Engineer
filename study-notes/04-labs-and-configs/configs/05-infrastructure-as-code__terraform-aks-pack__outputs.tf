output "resource_group_name" {
  value = azurerm_resource_group.platform.name
}

output "aks_cluster_name" {
  value = azurerm_kubernetes_cluster.aks.name
}

output "aks_oidc_issuer_url" {
  value       = azurerm_kubernetes_cluster.aks.oidc_issuer_url
  description = "Use this issuer URL when creating Federated Identity Credentials for Workload Identity."
}

output "acr_login_server" {
  value = azurerm_container_registry.acr.login_server
}

output "key_vault_id" {
  value = azurerm_key_vault.platform.id
}

output "key_vault_uri" {
  value = azurerm_key_vault.platform.vault_uri
}

output "subnet_ids" {
  value = { for k, s in azurerm_subnet.subnets : k => s.id }
}
