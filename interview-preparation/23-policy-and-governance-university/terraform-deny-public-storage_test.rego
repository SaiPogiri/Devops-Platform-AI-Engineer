# Needs Hands-On Validation: Run with `opa test -v terraform-deny-public-storage.rego terraform-deny-public-storage_test.rego`
package terraform.security_test

import rego.v1

import data.terraform.security

test_deny_public_blob_and_tls10 if {
  plan := {
    "resource_changes": [{
      "address": "azurerm_storage_account.bad",
      "type": "azurerm_storage_account",
      "change": {
        "actions": ["create"],
        "after": {
          "allow_nested_items_to_be_public": true,
          "public_network_access_enabled": true,
          "min_tls_version": "TLS1_0",
          "tags": {},
        },
      },
    }],
  }
  count(security.deny) == 3 with input as plan
  count(security.warn) == 1 with input as plan
}

test_allow_compliant_storage if {
  plan := {
    "resource_changes": [{
      "address": "azurerm_storage_account.good",
      "type": "azurerm_storage_account",
      "change": {
        "actions": ["create"],
        "after": {
          "allow_nested_items_to_be_public": false,
          "public_network_access_enabled": false,
          "min_tls_version": "TLS1_2",
          "tags": {"cost-center": "cc-402"},
        },
      },
    }],
  }
  count(security.deny) == 0 with input as plan
  count(security.warn) == 0 with input as plan
}

test_ignore_deleted_storage if {
  plan := {
    "resource_changes": [{
      "address": "azurerm_storage_account.old",
      "type": "azurerm_storage_account",
      "change": {
        "actions": ["delete"],
        "after": null,
      },
    }],
  }
  count(security.deny) == 0 with input as plan
}
