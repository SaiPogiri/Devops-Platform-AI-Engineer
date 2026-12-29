# Admission Controllers, OPA/Rego/Gatekeeper & Kyverno

> **Status Note:** Policies and manifests in this lesson are written against Kubernetes v1.30+, Gatekeeper v3, OPA/Rego v1, and Kyverno v1.12+, and are marked `Needs Hands-On Validation` until verified on your local cluster (see Lab 05).

---

## 6. Kubernetes Admission Controllers & Webhooks

Every mutating request (`CREATE`, `UPDATE`, `DELETE`, `CONNECT`) to `kube-apiserver` passes through this pipeline:

```text
Client Request
  → Authentication (who are you?)
  → Authorization / RBAC (are you allowed?)
  → Mutating Admission Controllers (in-tree + MutatingWebhookConfiguration + MutatingAdmissionPolicy)
  → Object Schema Validation (OpenAPI / CRD schema)
  → Validating Admission Controllers (in-tree + ValidatingWebhookConfiguration + ValidatingAdmissionPolicy)
  → Persisted to etcd
```

### Key Operational & Security Safeguards for Webhooks
1. **`failurePolicy: Fail` vs `Ignore`:**
   - Security policies use `Fail` (fail-closed) — if the webhook pod is down, non-exempt creates are blocked.
   - **Critical rule:** ALWAYS exclude `kube-system`, `gatekeeper-system`/`kyverno`, and CNI namespaces via `namespaceSelector`! Otherwise, if webhook pods crash, they cannot restart themselves — **total cluster deadlock**.
2. **Low `timeoutSeconds` (e.g., 5–10s)** so a hung webhook doesn't exhaust API server worker threads.
3. **Kubernetes Native `ValidatingAdmissionPolicy` (CEL — GA in v1.30):**
   - Runs **in-process** inside `kube-apiserver` using Common Expression Language (CEL) — zero webhook network latency, zero pod crash deadlock risk! Ideal for fast, simple validation rules.

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: deny-latest-image-tag
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: ["apps"]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["deployments"]
  validations:
    - expression: "object.spec.template.spec.containers.all(c, !c.image.endsWith(':latest'))"
      message: "Container images must use an immutable version tag or sha256 digest, never ':latest'."
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: deny-latest-image-tag-binding
spec:
  policyName: deny-latest-image-tag
  validationActions: [Deny, Audit]
  matchResources:
    namespaceSelector:
      matchExpressions:
        - key: kubernetes.io/metadata.name
          operator: NotIn
          values: ["kube-system"]
```

---

## 7. OPA (Open Policy Agent), Rego & Gatekeeper

**When to choose OPA / Gatekeeper:** You want a **single unified policy language (Rego)** spanning Kubernetes admission, Terraform plans (`conftest`/`opa eval`), Envoy/APIM authorization, CI pipelines, and custom microservice AuthZ.

### Core Gatekeeper Architecture
1. **`ConstraintTemplate`** — Defines the policy **schema (CRD)** and **Rego logic** (reusable parameterizable blueprint).
2. **`Constraint`** — Instantiates the `ConstraintTemplate` with specific `match` scopes, `parameters`, and `enforcementAction` (`dryrun` / `warn` / `deny`).
3. **Audit Controller** — Periodically evaluates existing cluster resources (Detective control) and writes violations into the Constraint `.status.violations`!

### Example: Require Standard Cost & Owner Labels

```yaml
apiVersion: templates.gatekeeper.sh/v1
kind: ConstraintTemplate
metadata:
  name: k8srequiredlabels
spec:
  crd:
    spec:
      names:
        kind: K8sRequiredLabels
      validation:
        openAPIV3Schema:
          type: object
          properties:
            labels:
              type: array
              items:
                type: string
  targets:
    - target: admission.k8s.gatekeeper.sh
      code:
        - engine: Rego
          source:
            rego: |
              package k8srequiredlabels

              violation[{"msg": msg, "details": {"missing_labels": missing}}] {
                provided := {label | input.review.object.metadata.labels[label]}
                required := {label | label := input.parameters.labels[_]}
                missing := required - provided
                count(missing) > 0
                msg := sprintf("Missing required labels: %v", [missing])
              }
---
apiVersion: constraints.gatekeeper.sh/v1beta1
kind: K8sRequiredLabels
metadata:
  name: must-have-governance-labels
spec:
  enforcementAction: warn   # Phase 1: dryrun -> Phase 2: warn -> Phase 3: deny
  match:
    kinds:
      - apiGroups: ["apps"]
        kinds: ["Deployment", "StatefulSet"]
    excludedNamespaces: ["kube-system", "gatekeeper-system"]
  parameters:
    labels: ["app.kubernetes.io/part-of", "team", "cost-center"]
```

### Positive & Negative Unit Testing with `opa test` / `gator test`
```bash
# Test Gatekeeper ConstraintTemplate & Constraints locally before deploying to cluster
gator verify ./policy-tests/suite.yaml
```
- **Positive test:** Deployment with `app.kubernetes.io/part-of: billing`, `team: finops`, `cost-center: cc-402` → `0 violations`.
- **Negative test:** Deployment missing `cost-center` → `violation` containing `"Missing required labels: {\"cost-center\"}"`.

### Troubleshooting Gatekeeper
- `kubectl get constrainttemplates` → confirm `CREATED: true` (Rego syntax errors surface in `.status.byPod[].errors`).
- `kubectl get k8srequiredlabels must-have-governance-labels -o yaml` → read `.status.violations` from the audit controller.
- Check webhook health: `kubectl logs -n gatekeeper-system -l control-plane=controller-manager`.

---

## 8. Kyverno (Kubernetes-Native Policy Engine)

**When to choose Kyverno:** Your platform team prefers **pure YAML** (no Rego learning curve) and needs built-in **`validate`**, **`mutate`**, **`generate`** (e.g., auto-creating `NetworkPolicy`/`LimitRange`/`ResourceQuota` whenever a new Namespace is created!), and **`verifyImages`** (Cosign/Notary signature verification + attestation checks).

### Kyverno vs. OPA Gatekeeper vs. CEL

| Dimension | ValidatingAdmissionPolicy (CEL) | Kyverno | OPA Gatekeeper |
|---|---|---|---|
| Policy Language | CEL expressions | Pure YAML (with JMESPath) | Rego (GPL-style declarative policy lang) |
| External Data / Image Signatures | No | Built-in `verifyImages`, API lookups | Via External Data provider / Ratify |
| Mutate & Generate Resources | `MutatingAdmissionPolicy` (newer) | First-class (`mutate` + `generate`) | Mutation supported; no `generate` |
| Cross-Tool Policy Reuse (Terraform/Envoy) | K8s only | CLI supports JSON/YAML, best for K8s | Industry standard across K8s, TF, Envoy, APIs |
| Runtime Overhead | Lowest (in-process) | Webhook pod required | Webhook pod required |

### Example: Validate Non-Root + Disallow `:latest`

```yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: disallow-latest-tag-and-root
  annotations:
    policies.kyverno.io/category: Best Practices
    policies.kyverno.io/severity: high
spec:
  validationFailureAction: Audit   # Switch to Enforce after baseline remediation
  background: true                 # Detective scan of existing resources (PolicyReport)
  rules:
    - name: require-pinned-image-tag
      match:
        any:
          - resources:
              kinds: ["Pod"]
      exclude:
        any:
          - resources:
              namespaces: ["kube-system", "kyverno"]
      validate:
        message: "Images must specify an immutable tag or digest (not ':latest' or untagged)."
        pattern:
          spec:
            containers:
              - image: "!*:latest"
    - name: require-non-root
      match:
        any:
          - resources:
              kinds: ["Pod"]
      exclude:
        any:
          - resources:
              namespaces: ["kube-system", "kyverno"]
      validate:
        message: "Containers must run as non-root (runAsNonRoot: true)."
        pattern:
          spec:
            =(securityContext):
              =(runAsNonRoot): true
            containers:
              - =(securityContext):
                  =(runAsNonRoot): true
```

> **Kyverno `Pod` Auto-Gen Note:** Writing rules against `Pod` automatically generates matching rules for `Deployment`, `StatefulSet`, `DaemonSet`, `Job`, and `CronJob` so developers get immediate feedback on `kubectl apply -f deployment.yaml`!

### Local CLI Testing (`kyverno test`)
```bash
kyverno test ./kyverno-tests/
# Inspect live cluster detective reports
kubectl get policyreport -A
kubectl get clusterpolicyreport
```

---

## Companion Executable Configs
- [`gatekeeper-required-labels.yaml`](./gatekeeper-required-labels.yaml)
- [`kyverno-disallow-latest-and-root.yaml`](./kyverno-disallow-latest-and-root.yaml)

## References
- [Kubernetes ValidatingAdmissionPolicy](https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/)
- [OPA Gatekeeper Documentation](https://open-policy-agent.github.io/gatekeeper/website/docs/)
- [Kyverno Documentation](https://kyverno.io/docs/)

## Interview Questions (Senior / Principal)
1. **A misconfigured `ValidatingWebhookConfiguration` just broke all pod scheduling across the cluster, including the webhook pods themselves. How do you recover in 60 seconds?** *(Answer: Delete or patch the webhook configuration `failurePolicy` to `Ignore` or add `kube-system` exclusion using `kubectl delete validatingwebhookconfiguration <name>`, verify pods recover, fix the policy/selector in Git, and redeploy safely.)*
2. **How do you decide between Gatekeeper, Kyverno, and native CEL `ValidatingAdmissionPolicy` on a new AKS platform?** *(Answer: Use CEL for fast, simple static checks with zero operational risk; use Kyverno when you need namespace provisioning `generate`, `mutate`, and native Cosign `verifyImages` in YAML; choose Gatekeeper when a central security team standardizes on Rego across Terraform, Kubernetes, and API gateways.)*
3. **Why does enabling `validationFailureAction: Audit` in Kyverno matter even before switching to `Enforce`?** *(Answer: It populates `PolicyReport` CRDs continuously without breaking deploys, giving you exact violation counts per team/namespace so you can negotiate realistic remediation SLAs.)*
4. **What is the danger of running `mutate` policies on Deployments managed by Argo CD?** *(Answer: Argo CD sees perpetual `OutOfSync` drift between Git and live mutated objects; either keep mutations off Git-owned fields, configure `ignoreDifferences`, or shift mutations into CI/Helm templates.)*
