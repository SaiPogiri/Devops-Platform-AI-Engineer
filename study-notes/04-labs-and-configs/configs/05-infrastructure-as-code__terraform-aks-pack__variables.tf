variable "project" {
  type        = string
  description = "Short lowercase project prefix (e.g., hcplat)."
  validation {
    condition     = can(regex("^[a-z0-9-]{3,12}$", var.project))
    error_message = "project must be 3-12 lowercase alphanumeric/hyphen characters."
  }
}

variable "environment" {
  type        = string
  description = "Deployment environment."
  validation {
    condition     = contains(["dev", "qa", "uat", "prod"], var.environment)
    error_message = "environment must be one of: dev, qa, uat, prod."
  }
}

variable "location" {
  type        = string
  default     = "eastus2"
  description = "Primary Azure region."
}

variable "location_short" {
  type        = string
  default     = "eus2"
  description = "Short region code for naming."
}

variable "kubernetes_version" {
  type        = string
  default     = "1.31"
  description = "Supported AKS minor version (verify via az aks get-versions before apply)."
}

variable "enable_private_cluster" {
  type    = bool
  default = true
}

variable "availability_zones" {
  type    = list(string)
  default = ["1", "2", "3"]
}

variable "log_retention_days" {
  type    = number
  default = 90
}

variable "system_node_vm_size" {
  type    = string
  default = "Standard_D4s_v5"
}

variable "system_node_min" {
  type    = number
  default = 2
}

variable "system_node_max" {
  type    = number
  default = 4
}

variable "vnet_address_space" {
  type    = list(string)
  default = ["10.40.0.0/16"]
}

variable "subnets" {
  type = map(object({
    cidr                = string
    is_private_endpoint = bool
    service_endpoints   = list(string)
  }))
}

variable "aks_nsg_rules" {
  type = map(object({
    priority                   = number
    direction                  = string
    access                     = string
    protocol                   = string
    source_port_range          = string
    destination_port_range     = string
    source_address_prefix      = string
    destination_address_prefix = string
  }))
}

variable "extra_node_pools" {
  type = map(object({
    vm_size         = string
    subnet_key      = string
    min_count       = number
    max_count       = number
    os_disk_size_gb = number
    labels          = map(string)
    taints          = list(string)
  }))
}

variable "extra_tags" {
  type    = map(string)
  default = {}
}
