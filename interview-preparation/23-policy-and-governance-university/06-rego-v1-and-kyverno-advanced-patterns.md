# Rego v1 Deep Dive & Advanced Kyverno (`mutate`, `generate`, `PolicyException`)

> **Level 4–5 · Module 23.6 · Status:** `Needs Hands-On Validation` — test locally with `opa test` (see [`Lab 09`](../labs/09-opa-gatekeeper-and-rego-testing-lab.md)) and `kyverno test` (see [`Lab 05`](../labs/05-kyverno-and-opa-policy-lab.md)).

---

## 1. Rego v1 Essentials (What Trips Engineers Up Most)

Modern OPA (v1.0+) uses **`import rego.v1`**, requiring explicit `if` and `contains` keywords:

```rego
package terraform.security
import rego.v1

# Every body line is joined with logical AND!
deny contains msg if {
  some rc in input.resource_changes              # Iterate array safely
  rc.type == "azurerm_storage_account"           # Exact match
  "create" in rc.change.actions                  # Set/array membership
  after := rc.change.after                       # Local binding
  after.min_tls_version != "TLS1_2"              # Condition must hold
  msg := sprintf("%s enforces %v, not TLS1_2", [rc.address, after.min_tls_version])
}
```

### Top 4 Rego Gotchas
1. **Logical AND vs OR:** Lines inside one rule body are **AND**. To express **OR**, write **two separate `deny contains msg if { ... }` rules** (or check membership in a set `x in {"a", "b"}`).
2. **Undefined ≠ False (`not` trap):** If `rc.change.after.tags` is missing, `rc.change.after.tags["owner"] != ""` evaluates to **undefined** (rule silently skips!). Always use `object.get(rc.change.after, "tags", {})`!
3. **Terraform `after_unknown`:** Computed attributes aren't known during `terraform plan`. Check `not rc.change.after_unknown.min_tls_version` when needed so unknown values don't produce noisy false positives.
4. **Always pair every `.rego` file with a `_test.rego` file!** See companion file [`terraform-deny-public-storage_test.rego`](./terraform-deny-public-storage_test.rego) covering positive, negative, and tag-warning cases (`opa test -v .`).

---

## 2. Advanced Kyverno: `mutate`, `generate` & Scoped `PolicyException`

### A. `mutate` (Safe Default Injection — Watch Out for Argo CD Drift!)
Use `mutate` to inject safe non-Git-conflicting defaults (like `automountServiceAccountToken: false` or corporate monitoring annotations) — **never** silently mutate `spec.replicas` or image tags managed by Argo CD!

### B. `generate` (Zero-Touch Golden Namespace Provisioning)
Whenever a platform creates a new `Namespace` labeled `team`, Kyverno automatically generates its baseline **`NetworkPolicy`**, **`LimitRange`**, and **`ResourceQuota`** — see companion config [`kyverno-generate-namespace-baseline.yaml`](./kyverno-generate-namespace-baseline.yaml)!

### C. Scoped Time-Bound `PolicyException` (Better Than Disabling a Policy!)
```yaml
apiVersion: kyverno.io/v2
kind: PolicyException
metadata:
  name: hotfix-inc-2041-allow-unsigned
  namespace: kyverno
  annotations:
    owner: payments-lead@corp.com
    ticket: INC-2041
    expires-at: "2027-01-05T00:00:00Z"
spec:
  exceptions:
    - policyName: verify-signed-prod-images
      ruleNames: [check-cosign-signature]
  match:
    any:
      - resources:
          kinds: [Pod, Deployment]
          namespaces: [payments-prod]
          names: [checkout-hotfix]
```

---

## 3. Running Offline `kyverno test` in CI PRs
```yaml
# kyverno-test.yaml (minimal structure)
apiVersion: cli.kyverno.io/v1alpha1
kind: Test
metadata:
  name: disallow-latest-tests
policies:
  - kyverno-disallow-latest-and-root.yaml
resources:
  - test-pods.yaml
results:
  - policy: disallow-latest-tag-and-root
    rule: require-pinned-image-tag
    resources: [bad-latest-pod]
    kind: Pod
    result: fail
  - policy: disallow-latest-tag-and-root
    rule: require-pinned-image-tag
    resources: [good-pinned-pod]
    kind: Pod
    result: pass
```
```bash
kyverno test ./
```

## Troubleshooting & Common Mistakes
- **Forgetting `synchronize: true` on Kyverno `generate` rules:** Updating the baseline template later won't propagate to existing namespaces unless `synchronize: true` is set.
- **Writing `PolicyException` with wildcard `names: ["*"]`:** Defeats governance completely; always scope to exact resource name + ticket + expiry.
- **Checkov vs. Conftest vs. Sentinel:** Use **Checkov / Trivy Config** for instant CIS/HIPAA defaults, **Conftest (OPA/Rego)** for custom org policies against `tfplan.json`, and **Sentinel** only if standardized on paid HCP Terraform.

## Practical Self-Check Exercises
1. Run `opa test -v terraform-deny-public-storage.rego terraform-deny-public-storage_test.rego` and add a 5th test verifying `"delete"` actions are ignored by the public-storage rule (or blocked by a new destroy-protection rule!).
2. Explain why `object.get(obj, "tags", {})` prevents silent Rego rule bypasses when `tags` is omitted from a Terraform resource.

## Official References
- Open Policy Agent Rego v1 Reference: https://www.openpolicyagent.org/docs/latest/policy-language/
- Kyverno Generate Rules: https://kyverno.io/docs/writing-policies/generate/
- Kyverno Policy Exceptions: https://kyverno.io/docs/writing-policies/exceptions/
- Checkov IaC Scanning: https://www.checkov.io/1.Welcome/Quick%20Start.html
