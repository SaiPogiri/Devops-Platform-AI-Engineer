# Lab 06 — Local Terraform IaC Policy-as-Code Lab (`conftest` & `trivy`, $0 Cost)

> **Status:** `Needs Hands-On Validation` — runs completely offline with zero Azure/AWS/GCP credentials or billing!

## Learning Goals
1. Run static IaC misconfiguration scans with **Trivy Config**.
2. Evaluate simulated Terraform change payloads (`tfplan.json`) using **OPA / Conftest** and Rego v1.
3. Verify positive (compliant) and negative (non-compliant) test cases.
4. Practice designing CI PR gates that block insecure cloud deployments *before* `terraform apply`.

## Prerequisites
- `conftest` CLI (free open source) — OR `opa` CLI
- `trivy` CLI (free open source)
- Optional: `terraform` CLI

## 1. Create a Workspace with Deliberately Broken vs. Compliant Terraform
```bash
mkdir -p /tmp/tf-policy-lab && cd /tmp/tf-policy-lab

cat <<'EOF' > main.tf
resource "azurerm_storage_account" "bad_public" {
  name                            = "badpublicdemo12345"
  resource_group_name             = "rg-demo"
  location                        = "eastus"
  account_tier                    = "Standard"
  account_replication_type        = "LRS"
  allow_nested_items_to_be_public = true
  public_network_access_enabled   = true
  min_tls_version                 = "TLS1_0"
}
EOF
```

## 2. Static Scan with Trivy (No Cloud Login Required!)
```bash
trivy config . --severity HIGH,CRITICAL
```
*Expected Output:* Trivy flags critical/high misconfigurations on `azurerm_storage_account.bad_public` (public access enabled, TLS 1.0, missing HTTPS/infrastructure encryption guidance).

## 3. Simulate `tfplan.json` Negative & Positive Tests with Conftest
Copy the repository's Rego policy into `/tmp/tf-policy-lab/policies/`:
```bash
mkdir -p policies
cp /path/to/repo/interview-preparation/23-policy-and-governance-university/terraform-deny-public-storage.rego policies/
```

Create a **negative (insecure)** plan fixture:
```bash
cat <<'EOF' > bad-plan.json
{
  "resource_changes": [
    {
      "address": "azurerm_storage_account.bad_public",
      "type": "azurerm_storage_account",
      "change": {
        "actions": ["create"],
        "after": {
          "allow_nested_items_to_be_public": true,
          "public_network_access_enabled": true,
          "min_tls_version": "TLS1_0",
          "tags": {}
        }
      }
    }
  ]
}
EOF

conftest test bad-plan.json -p policies/
```
*Expected Output:* **Exit code 1** with `3` `FAIL` messages (public blob, TLS1_2, public network access) and `1` `WARN` message (`cost-center` tag missing).

Now create a **positive (compliant)** plan fixture:
```bash
cat <<'EOF' > good-plan.json
{
  "resource_changes": [
    {
      "address": "azurerm_storage_account.secure_prod",
      "type": "azurerm_storage_account",
      "change": {
        "actions": ["create"],
        "after": {
          "allow_nested_items_to_be_public": false,
          "public_network_access_enabled": false,
          "min_tls_version": "TLS1_2",
          "tags": {
            "cost-center": "cc-402"
          }
        }
      }
    }
  ]
}
EOF

conftest test good-plan.json -p policies/
```
*Expected Output:* **Exit code 0** — `0 failures, 0 warnings`.

## 4. Diagnostic Exercise: Add a Destroy-Protection Rule
Extend `policies/terraform-deny-public-storage.rego` with a rule that blocks `"delete"` actions on `azurerm_storage_account` or `azurerm_kubernetes_cluster`, then test against a fixture whose `"actions": ["delete", "create"]` (Terraform replacement!).

## 5. Cleanup
```bash
cd ~ && rm -rf /tmp/tf-policy-lab
```

## Optional Advanced Challenge
Pair this with `opa test` unit tests (`terraform_test.rego`) and run both `trivy config --exit-code 1` and `conftest test tfplan.json` in a GitHub Actions PR workflow using `terraform plan -out=tfplan.binary && terraform show -json tfplan.binary > tfplan.json`.
