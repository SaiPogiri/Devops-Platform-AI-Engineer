# Cloud Governance Deep Dive — GCP Organization Policies, Azure Policy Remediation & AWS SCP Audits

> **Level 4–5 · Module 23.5 · Status:** `Needs Hands-On Validation` — test inside a dedicated non-prod sandbox/OU before touching production tenants.

---

## 1. GCP Organization Policies (Boolean, List, `dryRunSpec` & Tag Conditions)

Unlike IAM (who can call an API), GCP **Organization Policies** constrain **how resources may be configured** down the hierarchy: `Organization → Folder → Project → Resource`.

### Boolean vs. List Constraints + Safe `dryRunSpec` Rollout
```yaml
# Example 1: Enforce dry-run BEFORE live block on disabling SA JSON keys
name: folders/9876543210/policies/iam.disableServiceAccountKeyCreation
dryRunSpec:
  rules:
    - enforce: true
spec:
  rules:
    - enforce: false   # Flip to true only after dryRunSpec audit logs show 0 breakages!
```

```yaml
# Example 2: List constraint with Resource Manager Tag exception (data residency!)
name: organizations/1234567890/policies/gcp.resourceLocations
spec:
  rules:
    - condition:
        expression: resource.matchTag("1234567890/allow_global_region", "true")
        title: Approved global CDN/DR projects
      values:
        allowedValues: ["in:us-locations", "in:eu-locations"]
    - values:
        allowedValues: ["in:eu-locations"]
```

### Key GCP Guardrails vs. VPC Service Controls
- `constraints/iam.disableServiceAccountKeyCreation` — forces Workload Identity Federation.
- `constraints/storage.publicAccessPrevention` — blocks `allUsers`/`allAuthenticatedUsers`.
- `constraints/compute.vmExternalIpAccess` — forbids public IPs on VMs except NAT/bastion projects.
- **VPC Service Controls (VPC-SC):** Different layer from Org Policies! VPC-SC builds a **data-exfiltration perimeter** around BigQuery, GCS, and Vertex AI so even a stolen credential **cannot** copy data out to an external GCP project.

### Troubleshooting GCP Org Policies
```bash
# Check effective inherited policy on a specific project
gcloud org-policies describe constraints/storage.publicAccessPrevention --project=<PROJECT_ID> --effective
```

---

## 2. Azure Policy — `DeployIfNotExists` Remediation Tasks, AKS Built-Ins & Exemptions

### Pattern: Auto-Deploy Key Vault Diagnostic Settings (`DeployIfNotExists`)
`Deny` breaks provisioning when teams forget logging; **`DeployIfNotExists`** lets the resource deploy, then automatically creates the missing diagnostic setting via a **Managed Identity**!

```json
{
  "policyRule": {
    "if": { "field": "type", "equals": "Microsoft.KeyVault/vaults" },
    "then": {
      "effect": "DeployIfNotExists",
      "details": {
        "type": "Microsoft.Insights/diagnosticSettings",
        "roleDefinitionIds": [
          "/providers/microsoft.authorization/roleDefinitions/b24988ac-6180-42a0-ab88-20f7382dd24c"
        ],
        "existenceCondition": {
          "field": "Microsoft.Insights/diagnosticSettings/workspaceId",
          "equals": "[parameters('logAnalyticsWorkspaceId')]"
        },
        "deployment": { "properties": { "mode": "incremental", "template": { "...": "ARM diagnosticSettings template" } } }
      }
    }
  }
}
```
> **Gotcha:** Assigning a `DeployIfNotExists` policy does **NOT** fix pre-existing vaults automatically! Trigger a **Remediation Task** in Azure Policy (or `az policy remediation create`) to backfill existing non-compliant resources.

### Time-Bound Exemption Record (Azure CLI / Bicep Concept)
```bash
az policy exemption create \
  --name "temp-legacy-kv-exemption" \
  --policy-assignment "/subscriptions/<SUB_ID>/providers/Microsoft.Authorization/policyAssignments/<ASSIGNMENT>" \
  --exemption-category "Waiver" \
  --expires-on "2027-02-01T00:00:00Z" \
  --display-name "Legacy KV diagnostic migration (INC-1042)"
```

### Azure Policy for AKS
Enable the Azure Policy add-on on AKS to run **built-in Gatekeeper initiatives** (e.g., *Kubernetes cluster pod security restricted standards*) and stream compliance straight into Microsoft Defender for Cloud / Azure Policy dashboards.

---

## 3. AWS Organizations SCPs — Inheritance, Audit & Tag Exceptions

### Critical Inheritance Math
An IAM policy `Allow` **never** overrides an SCP `Deny`. Furthermore, if an OU has an `Allow`-list SCP instead of the default `FullAWSAccess`, **both** parent OU and child Account SCPs must explicitly allow the action!

### Troubleshooting Explicit Denies (SCP vs. IAM Boundary vs. Resource Policy)
1. Decode exact CloudTrail / CLI error (`aws sts decode-authorization-message --encoded-message <MSG>`).
2. Look for: **`with an explicit deny in a service control policy`**.
3. Check the **account's full ancestry**: Root → Parent OU(s) → Account SCP attachments.
4. Confirm you did **not** forget global services (`iam:*`, `sts:*`, `route53:*`, `cloudfront:*`) in a region-lock SCP!

### Conditional SCP Exception (Approved Break-Glass Role Only)
```json
{
  "Sid": "DenyUnencryptedS3ExceptBreakGlass",
  "Effect": "Deny",
  "Action": "s3:PutBucketEncryption",
  "Resource": "*",
  "Condition": {
    "ArnNotLike": {
      "aws:PrincipalArn": "arn:aws:iam::*:role/PlatformBreakGlassRole"
    }
  }
}
```

---

## 4. Multi-Cloud Governance Comparison

| Feature | Azure Policy | AWS Organizations SCP | GCP Organization Policy |
| :--- | :--- | :--- | :--- |
| **Dry-run / Audit mode** | `Audit` / `AuditIfNotExists` | Simulate via IAM Access Analyzer / Sandbox OU | `dryRunSpec` |
| **Auto-remediation** | `DeployIfNotExists` / `Modify` + Remediation Task | Pair with **AWS Config** Auto-Remediation | Pair with Security Command Center / Cloud Functions |
| **Scoped exception** | `PolicyExemption` (with expiry!) | `ArnNotLike` / separate Exception OU | Resource Manager Tag `condition` |
| **Applies to top admin?** | Yes (unless explicitly exempted) | **No** (never applies to Management Account!) | Yes (hierarchy enforced) |

## Practical Self-Check Exercises
1. **Exercise 1:** Explain why GCP Organization Policy `dryRunSpec` solves the same rollout safety problem as Kyverno `Audit` and Gatekeeper `dryrun`.
2. **Exercise 2:** A developer gets `explicit deny in a service control policy` calling `s3:ListBuckets` in `us-west-2` with `AdministratorAccess`. Trace the 3 checks you perform first.
3. **Exercise 3:** Why is `az policy exemption create` with `--expires-on` vastly safer than temporarily switching an entire subscription assignment to `Disabled`?

## Official References
- GCP Organization Policy `dryRunSpec`: https://cloud.google.com/resource-manager/docs/organization-policy/simulate-policies
- Azure Policy Exemptions & Remediation: https://learn.microsoft.com/en-us/azure/governance/policy/concepts/exemption-structure
- AWS SCP Evaluation Logic: https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps_evaluation.html
