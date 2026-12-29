project                = "hcplat"
environment            = "dev"
location               = "eastus2"
location_short         = "eus2"
kubernetes_version     = "1.31"
enable_private_cluster = false
availability_zones     = ["1"]
log_retention_days     = 30
system_node_vm_size    = "Standard_D2s_v5"
system_node_min        = 1
system_node_max        = 2
vnet_address_space     = ["10.41.0.0/16"]

subnets = {
  aks_system        = { cidr = "10.41.0.0/22", is_private_endpoint = false, service_endpoints = ["Microsoft.KeyVault", "Microsoft.ContainerRegistry"] }
  aks_user          = { cidr = "10.41.4.0/22", is_private_endpoint = false, service_endpoints = ["Microsoft.KeyVault"] }
  aks_gpu           = { cidr = "10.41.8.0/24", is_private_endpoint = false, service_endpoints = [] }
  private_endpoints = { cidr = "10.41.9.0/24", is_private_endpoint = true,  service_endpoints = [] }
}

aks_nsg_rules = {
  allow_https_inbound = {
    priority                   = 100
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "443"
    source_address_prefix      = "VirtualNetwork"
    destination_address_prefix = "*"
  }
}

extra_node_pools = {
  apps = {
    vm_size         = "Standard_D4s_v5"
    subnet_key      = "aks_user"
    min_count       = 1
    max_count       = 3
    os_disk_size_gb = 128
    labels          = { "workload-type" = "microservices" }
    taints          = []
  }
  gpu = {
    vm_size         = "Standard_NC4as_T4_v3"
    subnet_key      = "aks_gpu"
    min_count       = 0 # Scale to zero in Dev to avoid idle GPU spend
    max_count       = 1
    os_disk_size_gb = 128
    labels          = { "workload-type" = "ai-gpu", "sku" = "gpu" }
    taints          = ["nvidia.com/gpu=true:NoSchedule"]
  }
}

extra_tags = {
  CostCenter = "Platform-Dev"
}
