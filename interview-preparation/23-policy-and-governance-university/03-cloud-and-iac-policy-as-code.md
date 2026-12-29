# Cloud & IaC Policy-as-Code (Azure Policy, AWS SCPs, GCP Org Policies, Terraform)

> **Status Note:** Cloud policy snippets and Rego examples are grounded in official provider structures and marked `Needs Hands-On Validation` until evaluated against your own non-prod tenant/sandbox or local `conftest`/`trivy` CLI (see Lab 06).

---

## 9. Azure Policy (Including Azure Policy for AKS)

**Scope hierarchy:** `Management Group → Subscription → Resource Group → Resource`. Policies inherit downward; you can assign **Exemptions** (`Waiver` or `Mitigated`) with mandatory expiration dates.

### Key Effects (Mapped to Control Taxonomy)
- **Preventive:** `Deny` (blocks ARM PUT/POST)
- **Detective:** `Audit`, `AuditIfNotExists` (shows non-compliant in Azure Policy Compliance dashboard)
- **Corrective:** `Modify`, `DeployIfNotExists` (auto-deploys diagnostic settings, private DNS zones, or Key Vault logging via Managed Identity)
- **Kill-switch:** `Disabled` (temporarily disable without deleting assignment)

### Example: Deny Public Network Access on Azure Storage Accounts (Custom Azure Policy Rule)
```json
{
  "properties": {
    "displayName": "Deny public network access on Storage Accounts",
    "policyType": "Custom",
    "mode": "Indexed",
    "parameters": {
      "effect": {
        "type": "String",
        "allowedValues": ["Audit", "Deny", "Disabled"],
        "defaultValue": "Audit"
      }
    },
    "policyRule": {
      "if": {
        "allOf": [
          { "field": "type", "equals": "Microsoft.Storage/storageAccounts" },
          { "field": "Microsoft.Storage/storageAccounts/publicNetworkAccess", "notEquals": "Disabled" }
        ]
      },
      "then": { "effect": "[parameters('effect')]" }
    }
  }
}
```
- **AKS Integration:** Enabling the **Azure Policy add-on for AKS** deploys Gatekeeper under the hood and syncs built-in initiatives (e.g., *Kubernetes cluster pod security restricted standards for Linux-based workloads*) directly into Azure Policy Compliance reporting.
- **Gotcha:** Azure Policy only evaluates on **ARM resource writes** and periodic background scans — it does **not** automatically remediate existing resources until you run a **Remediation Task**. Also avoid assigning `Deny` on tags before testing ARM templates that create hidden child resources (e.g., AKS managed node resource groups `MC_*`).

---

## 10. AWS Organizations & Service Control Policies (SCPs)

**What SCPs are:** Preventive **permission boundaries** (guardrails) applied at the AWS Organization Root, Organizational Units (OUs), or member Accounts.

**Critical Mental Model:** An SCP **never grants permissions** — it only sets the **maximum allowed permissions**. Effective permission = `SCP ∩ Identity Policy (IAM) ∩ Resource Policy`. SCPs do **not** apply to the Organization **Management Account**.

### Example: Region Restriction + Prevent Leaving Org + Protect CloudTrail
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyNonApprovedRegions",
      "Effect": "Deny",
      "NotAction": [
        "iam:*",
        "organizations:*",
        "route53:*",
        "cloudfront:*",
        "waf:*",
        "support:*",
        "sts:*"
      ],
      "Resource": "*",
      "Condition": {
        "StringNotEquals": {
          "aws:RequestedRegion": ["us-east-1", "eu-west-1", "ap-south-1"]
        }
      }
    },
    {
      "Sid": "ProtectCloudTrail",
      "Effect": "Deny",
      "Action": [
        "cloudtrail:DeleteTrail",
        "cloudtrail:StopLogging",
        "cloudtrail:UpdateTrail"
      ],
      "Resource": "*"
    },
    {
      "Sid": "PreventLeavingOrganization",
      "Effect": "Deny",
      "Action": ["organizations:LeaveOrganization"],
      "Resource": "*"
    }
  ]
}
```
- **Global Service Trap:** Notice the `NotAction` exemption for `iam:*`, `route53:*`, `cloudfront:*`, etc.! Forgetting global services in a region-lock SCP immediately breaks IAM login, DNS changes, and billing dashboards across your org.
- **Rollout Strategy:** Never test a new SCP on the Root OU. Attach to a dedicated `Sandbox` OU first, validate with IAM Access Analyzer + CloudTrail `AccessDenied` logs, then promote through `NonProd → Prod`.

---

## 11. GCP Organization Policies

**Scope hierarchy:** `Organization → Folder → Project → Resource`. Unlike IAM (who can do what), Organization Policies constrain **how** resources can be configured (boolean or list constraints).

### High-Value Baseline Constraints
- `constraints/iam.disableServiceAccountKeyCreation` — Forces Workload Identity Federation instead of long-lived JSON keys.
- `constraints/storage.uniformBucketLevelAccess` — Disables legacy per-object ACLs.
- `constraints/storage.publicAccessPrevention` — Blocks `allUsers` / `allAuthenticatedUsers` public buckets.
- `constraints/compute.vmExternalIpAccess` — Prevents public IPs on VMs except approved bastion/NAT projects.
- `constraints/gcp.resourceLocations` — Enforces data residency (e.g., `in:eu-locations`).

```yaml
# Example gcloud org-policies set-policy payload
name: organizations/1234567890/policies/iam.disableServiceAccountKeyCreation
spec:
  rules:
    - enforce: true
```
- **Tag-Based Exceptions:** Use GCP **Resource Manager Tags** in policy `condition` blocks to carve out narrow, auditable exceptions without loosening the entire Folder.

---

## 12. Terraform IaC Policy-as-Code (Shift-Left Governance)

Catch misconfigurations **before `terraform apply`** runs against a live cloud API by evaluating `terraform plan -out=tfplan.binary && terraform show -json tfplan.binary > tfplan.json`.

### Tooling Comparison

| Tool | Best Strength | Policy Language | Cost |
|---|---|---|---|
| **OPA / Conftest** | Custom enterprise rules against `tfplan.json` (knows computed values & modules!) | Rego | Free / Open Source |
| **Trivy Config** | Zero-setup built-in MISCONFIG checks for Terraform, Dockerfile, K8s | Built-in + Rego | Free / Open Source |
| **Checkov** | Huge library of compliance-mapped checks (CIS, HIPAA, SOC 2, NIST) | Python / YAML | Free / Open Source |
| **HCP Terraform Sentinel / OPA** | Native enforcement inside Terraform Cloud / Enterprise runs | Sentinel / Rego | Paid tier |

### Example: Rego Policy Blocking Public Storage & Missing Encryption (`tfplan.json`)
```rego
package terraform.security

import rego.v1

deny contains msg if {
  some rc in input.resource_changes
  rc.type == "azurerm_storage_account"
  rc.change.actions[_] in {"create", "update"}
  after := rc.change.after

  after.allow_nested_items_to_be_public == true
  msg := sprintf("%s must not allow public blob access.", [rc.address])
}

deny contains msg if {
  some rc in input.resource_changes
  rc.type == "azurerm_storage_account"
  rc.change.actions[_] in {"create", "update"}
  after := rc.change.after

  after.min_tls_version != "TLS1_2"
  msg := sprintf("%s must enforce min_tls_version = 'TLS1_2' (got %v).", [rc.address, after.min_tls_version])
}
```

### Positive & Negative Test Commands (See Lab 06)
```bash
# Scan static HCL before even calling a cloud provider
trivy config ./terraform --severity HIGH,CRITICAL --exit-code 1

# Evaluate Terraform plan JSON with Conftest (OPA)
conftest test tfplan.json -p ./policies/terraform-deny-public-storage.rego
```
- **Watch Out for `after_unknown`:** Computed Terraform attributes aren't populated in `rc.change.after` during plan — write rules defensively so unknown values warn instead of silently passing or crashing.

---

## Companion Executable Config
- [`terraform-deny-public-storage.rego`](./terraform-deny-public-storage.rego)

## References
- [Azure Policy Documentation](https://learn.microsoft.com/en-us/azure/governance/policy/)
- [AWS Organizations SCPs](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html)
- [GCP Organization Policy Service](https://cloud.google.com/resource-manager/docs/organization-policy/overview)
- [Conftest Documentation](https://www.conftest.dev/)

## Interview Questions (Senior / Principal)
1. **Why must you evaluate `tfplan.json` in addition to scanning static `.tf` files?** *(Answer: Static HCL scanners cannot always resolve dynamic expressions, variables, `tfvars`, module defaults, or conditional `count`/`for_each` resources; `tfplan.json` represents the exact resolved change graph Terraform intends to execute.)*
2. **An engineer has `AdministratorAccess` IAM policy in an AWS member account, yet `ec2:RunInstances` returns an explicit deny in `eu-central-1`. Where do you look?** *(Answer: Organization SCPs attached to the Account, parent OU, or Root OU — likely a region-restriction SCP.)*
3. **Compare Azure Policy `Deny` vs. `DeployIfNotExists` when governing Key Vault diagnostics across 50 subscriptions.** *(Answer: `Deny` rejects deployments missing diagnostic settings, which can break vendor ARM templates; `DeployIfNotExists` auto-attaches diagnostics asynchronously using a Managed Identity, achieving consistent detective telemetry without breaking provisioning.)*
4. **Why do SCPs NOT protect the AWS Organization Management Account?** *(Answer: By AWS design, SCPs never apply to the management account to prevent total org lockout; therefore, keep zero application workloads in the management account and lock down root access with hardware MFA.)*
