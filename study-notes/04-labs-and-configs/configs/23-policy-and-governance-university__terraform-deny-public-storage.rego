# Needs Hands-On Validation: Run with `conftest test tfplan.json -p .` (Lab 06).
# OPA / Rego v1 policy for Terraform plan JSON (`terraform show -json tfplan.binary`).
package terraform.security

import rego.v1

deny contains msg if {
  some rc in input.resource_changes
  rc.type == "azurerm_storage_account"
  some action in rc.change.actions
  action in {"create", "update"}
  after := rc.change.after

  after.allow_nested_items_to_be_public == true
  msg := sprintf("%s must set allow_nested_items_to_be_public = false.", [rc.address])
}

deny contains msg if {
  some rc in input.resource_changes
  rc.type == "azurerm_storage_account"
  some action in rc.change.actions
  action in {"create", "update"}
  after := rc.change.after

  after.min_tls_version != "TLS1_2"
  msg := sprintf("%s must enforce min_tls_version = 'TLS1_2' (found %v).", [rc.address, after.min_tls_version])
}

deny contains msg if {
  some rc in input.resource_changes
  rc.type == "azurerm_storage_account"
  some action in rc.change.actions
  action in {"create", "update"}
  after := rc.change.after

  after.public_network_access_enabled == true
  msg := sprintf("%s must disable public_network_access_enabled for regulated workloads.", [rc.address])
}

warn contains msg if {
  some rc in input.resource_changes
  rc.type == "azurerm_storage_account"
  some action in rc.change.actions
  action in {"create", "update"}
  tags := object.get(rc.change.after, "tags", {})
  not tags["cost-center"]
  msg := sprintf("%s is missing recommended tag 'cost-center'.", [rc.address])
}
