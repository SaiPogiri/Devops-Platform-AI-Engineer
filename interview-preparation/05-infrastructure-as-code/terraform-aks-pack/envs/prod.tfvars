project                = "hcplat"
environment            = "prod"
location               = "eastus2"
location_short         = "eus2"
kubernetes_version     = "1.31"
enable_private_cluster = true
availability_zones     = ["1", "2", "3"]
log_retention_days     = 365 # HIPAA audit retention baseline (verify org policy)
system_node_vm_size    = "Standard_D4s_v5"
system_node_min        = 3
system_node_max        = 5
vnet_address_space     = ["10.40.0.0/16"]

subnets = {
  aks_system        = { cidr = "10.40.0.0/22", is_private_endpoint = false, service_endpoints = [] }
  aks_user          = { cidr = "10.40.4.0/21", is_private_endpoint = false, service_endpoints = [] }
  aks_gpu           = { cidr = "10.40.12.0/23", is_private_endpoint = false, service_endpoints = [] }
  private_endpoints = { cidr = "10.40.14.0/24", is_private_endpoint = true,  service_endpoints = [] }
}

aks_nsg_rules = {
  allow_vnet_https = {
    priority                   = 100
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "443"
    source_address_prefix      = "VirtualNetwork"
    destination_address_prefix = "*"
  }
  deny_internet_inbound = {
    priority                   = 4096
    direction                  = "Inbound"
    access                     = "Deny"
    protocol                   = "*"
    source_port_range          = "*"
    destination_port_range     = "*"
    source_address_prefix      = "Internet"
    destination_address_prefix = "*"
  }
}

extra_node_pools = {
  apps = {
    vm_size         = "Standard_D8s_v5"
    subnet_key      = "aks_user"
    min_count       = 3
    max_count       = 20
    os_disk_size_gb = 128
    labels          = { "workload-type" = "microservices" }
    taints          = []
  }
  gpu = {
    vm_size         = "Standard_NC24ads_A100_v4"
    subnet_key      = "aks_gpu"
    min_count       = 0
    max_count       = 2
    os_disk_size_gb = 256
    labels          = { "workload-type" = "ai-gpu", "sku" = "gpu" }
    taints          = ["nvidia.com/gpu=true:NoSchedule"]
  }
}

extra_tags = {
  CostCenter = "Healthcare-Prod"
  DataClass  = "PHI"
}
