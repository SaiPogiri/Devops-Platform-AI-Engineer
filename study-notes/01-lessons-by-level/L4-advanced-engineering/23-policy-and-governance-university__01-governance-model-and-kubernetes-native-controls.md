# Governance Model & Kubernetes-Native Policy Controls

> **Status Note:** Policies and manifests in this lesson are written against current upstream Kubernetes APIs and marked `Needs Hands-On Validation` until you execute them against your own `kind` / AKS / EKS / GKE cluster (see Lab 05). Always test in `audit` / `warn` mode before enabling `enforce`.

---

## 0. The Governance Control Taxonomy: Preventive vs. Detective vs. Corrective

Mature platform governance never relies on a single gate. Every policy should be classified by **when** it acts and **what** it does:

| Control Type | When It Runs | Action Taken | Kubernetes / Cloud Examples | Failure Mode if Used Alone |
|---|---|---|---|---|
| **Preventive** | Before state is persisted (CI PR, `terraform plan`, API admission) | Rejects / blocks non-compliant request (`Deny`) | PSA `enforce`, ValidatingWebhook, Gatekeeper `deny`, Kyverno `Enforce`, AWS SCP, Azure Policy `Deny`, GCP Org Policy | Slows delivery or blocks emergency hotfixes if poorly exempted; blind to legacy drift created before policy existed |
| **Detective** | Continuously against existing/live state | Alerts, reports compliance score, logs violations | PSA `audit`/`warn`, Gatekeeper `audit` / `warn`, Kyverno `Audit`, Azure Policy `Audit`, AWS Config rules, Trivy Operator periodic scans | Does not stop bad deployments from landing in production |
| **Corrective (Remediation)** | At admission (mutation) or asynchronously post-creation | Automatically patches, quarantines, or deletes non-compliant resources | Kyverno `mutate`/`generate`, Gatekeeper mutation, Azure Policy `DeployIfNotExists`/`Modify`, AWS Config Auto-Remediation, MutatingAdmissionPolicy | Can surprise developers with unexpected config diffs vs. Git (breaking GitOps parity / causing Argo CD `OutOfSync`!) |

> **GitOps Golden Rule:** Prefer **Preventive (block bad Git manifests in CI + Admission)** over silent **Corrective mutation** of spec fields that Argo CD reconciles. If you must mutate defaults (e.g., sidecar injection or corporate cost labels), configure Argo CD `ignoreDifferences` or perform the mutation upstream in Helm/Kustomize/Backstage templates.

---

## 1. Pod Security Standards (PSS) & Pod Security Admission (PSA)

**Pod Security Admission (PSA)** is Kubernetes' built-in replacement for deprecated PodSecurityPolicy (PSP). It enforces three standardized profiles defined by **Pod Security Standards (PSS)**:

| Profile | Intended Workloads | Key Restrictions |
|---|---|---|
| `privileged` | CNI plugins, storage drivers, monitoring agents requiring host access | Unrestricted |
| `baseline` | Standard enterprise apps with minimal hardening | Blocks `hostNetwork`, `hostPID`, `hostIPC`, `privileged: true`, dangerous `capabilities`, `hostPath`, `procMount` overrides |
| `restricted` | Regulated / multi-tenant / internet-facing microservices (HIPAA, PCI, SOC 2) | Everything in `baseline` PLUS requires `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]`, and `seccompProfile.type: RuntimeDefault` (or `Localhost`) |

### Namespace Enforcement Configuration (Audit vs. Warn vs. Enforce)

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: payments-prod
  labels:
    # Mode 1: Block violations on Pod creation/update
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/enforce-version: v1.31
    # Mode 2: Emit warning headers to kubectl/CI while testing stricter future rules
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/warn-version: latest
    # Mode 3: Record violations in kube-apiserver audit logs (detects existing non-compliant pods too!)
    pod-security.kubernetes.io/audit: restricted
    pod-security.kubernetes.io/audit-version: v1.31
```

### Positive vs. Negative Test Cases

- **Positive (Allowed under `restricted`):**
  ```yaml
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: api
      image: ghcr.io/org/api@sha256:0000000000000000000000000000000000000000000000000000000000000000
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]
  ```
- **Negative (Rejected by `restricted`):** Missing `seccompProfile`, running as UID `0`, `allowPrivilegeEscalation` omitted (defaults to `true`!), or `capabilities.add: ["NET_ADMIN"]`.

### Troubleshooting PSA Rejections
- Note that PSA evaluates **Pods**, not Deployments directly! A `Deployment` apply succeeds, and then the ReplicaSet fails to create Pods with `Error creating: pods "api-xxx" is forbidden: violates PodSecurity "restricted:v1.31"`. Always check `kubectl describe rs -n <ns>` or `kubectl get events -n <ns> --sort-by=.lastTimestamp`.
- **Exception Handling:** Never disable PSA cluster-wide. Grant tightly scoped namespace exceptions via `AdmissionConfiguration` (`exemptions.namespaces`, `exemptions.usernames`, `exemptions.runtimeClasses`) in managed/self-hosted clusters, or place privileged daemonsets in `kube-system` / dedicated infra namespaces.

---

## 2. ResourceQuota & LimitRange

**Why both exist:**
- **`LimitRange`** acts **per Pod/Container** (preventive + corrective default injector): sets default `requests`/`limits` and enforces min/max bounds per container or PVC.
- **`ResourceQuota`** acts **per Namespace** (preventive aggregate cap): prevents one team from exhausting cluster capacity or runaway autoscaling spend.

```yaml
apiVersion: v1
kind: LimitRange
metadata:
  name: standard-container-bounds
  namespace: payments-prod
spec:
  limits:
    - type: Container
      default:          # Applied as limits if omitted
        cpu: "500m"
        memory: "512Mi"
      defaultRequest:   # Applied as requests if omitted
        cpu: "100m"
        memory: "128Mi"
      min:
        cpu: "25m"
        memory: "32Mi"
      max:
        cpu: "4"
        memory: "8Gi"
      maxLimitRequestRatio:
        cpu: "4"
        memory: "2"
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: payments-prod-quota
  namespace: payments-prod
spec:
  hard:
    requests.cpu: "20"
    requests.memory: "40Gi"
    limits.cpu: "40"
    limits.memory: "64Gi"
    pods: "80"
    persistentvolumeclaims: "20"
    requests.storage: "500Gi"
    services.loadbalancers: "1"
    count/jobs.batch: "10"
```

### Critical Gotcha (Production Outage Classic)
When a `ResourceQuota` specifies `requests.cpu` or `limits.memory`, **every Pod created in that namespace MUST define those fields** (either explicitly or injected via `LimitRange`). Otherwise ReplicaSet creation fails immediately with: `exceeded quota: payments-prod-quota, requested: limits.memory=0... failed quota: must specify limits.memory`.

### Positive / Negative Tests
- **Positive:** Container specifying `requests: 200m / 256Mi`, `limits: 500m / 512Mi` succeeds (ratio CPU 2.5x ≤ 4x, Mem 2x ≤ 2x).
- **Negative:** Container requesting `cpu: 50m` and `limits.cpu: 1` fails `LimitRange` (`maxLimitRequestRatio` 20x > 4x).

---

## 3. Requests, Limits & QoS Classes Governance

Kubernetes assigns a **Quality of Service (QoS)** class to every Pod, determining eviction order under node memory pressure:

| QoS Class | Condition | Eviction Priority | Recommended Workload |
|---|---|---|---|
| `Guaranteed` | Every container sets `requests == limits` for **both** CPU and Memory | Evicted **last** | Stateful DBs, Kafka brokers, Tier-1 payment/auth APIs |
| `Burstable` | At least one container has a request/limit, not meeting `Guaranteed` | Evicted **second** (weighted by usage vs. request) | Standard stateless microservices, batch workers |
| `BestEffort` | No requests or limits set on any container | Evicted **first** | Ephemeral dev/sandbox experiments only (block in prod!) |

### Governance Policy Recommendations
- **Memory:** Set `limits.memory` conservatively (often `requests.memory == limits.memory` for `Guaranteed` Tier-1 JVM/.NET services so memory doesn't overcommit nodes and trigger kernel OOM storms).
- **CPU:** Consider **omitting `limits.cpu`** for latency-sensitive APIs on dedicated pools where CFS quota throttling causes p99 tail-latency spikes—*OR* keep high `limits.cpu` (`4x` request) while enforcing `requests.cpu` strictly for bin-packing and HPA accuracy. Always align policy with your SRE latency SLOs rather than blindly setting `limits.cpu == requests.cpu`.

---

## 4. RBAC, ServiceAccounts & Workload Identity

### Least-Privilege Rules
1. **Never use `cluster-admin`** for apps, developers, or CI pipelines.
2. **Disable auto-mounted ServiceAccount tokens** on workloads that don't call the Kubernetes API (`automountServiceAccountToken: false`).
3. **Never share the `default` ServiceAccount** across workloads.
4. **Never store static cloud keys/secrets** in Kubernetes `Secret`s when **Workload Identity** (Azure Entra Workload ID, AWS IRSA / EKS Pod Identity, GCP Workload Identity Federation) is available.
5. **Avoid wildcard verbs/resources** (`verbs: ["*"]`, `resources: ["*"]`, `secrets` read access across namespaces).

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: billing-api-sa
  namespace: billing-prod
  annotations:
    azure.workload.identity/client-id: "<ENTRA_MANAGED_IDENTITY_CLIENT_ID>"
automountServiceAccountToken: false
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: billing-config-reader
  namespace: billing-prod
rules:
  - apiGroups: [""]
    resources: ["configmaps"]
    resourceNames: ["billing-feature-flags"]   # Narrowest possible scope!
    verbs: ["get", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: billing-config-reader-binding
  namespace: billing-prod
subjects:
  - kind: ServiceAccount
    name: billing-api-sa
    namespace: billing-prod
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: billing-config-reader
```

### Troubleshooting RBAC
```bash
# Test effective permissions as a specific user, group, or ServiceAccount
kubectl auth can-i get secrets -n billing-prod --as=system:serviceaccount:billing-prod:billing-api-sa
kubectl auth can-i --list -n billing-prod --as=alice@corp.com
```

---

## 5. NetworkPolicy & Zero-Trust Microsegmentation

By default in Kubernetes, **all Pods can talk to all other Pods across all namespaces** (flat network). Note that `NetworkPolicy` objects are **no-ops unless your CNI enforces them** (e.g., Cilium, Calico, Azure CNI Powered by Cilium; default `kubenet` without Calico/Cilium ignores `NetworkPolicy`!).

### Baseline Pattern: Default-Deny + Explicit DNS Egress + Explicit Ingress

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: payments-prod
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns-egress
  namespace: payments-prod
spec:
  podSelector: {}
  policyTypes:
    - Egress
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53
```

### Critical Trap: DNS Label & Outage
In `default-deny-all` egress policies, **forgetting `allow-dns-egress` immediately breaks all service discovery and external HTTPS calls**. Notice the AND vs. OR YAML pitfall:
- **AND** (two keys in the *same* list item): `- namespaceSelector: ...` **and** `podSelector: ...` → matches pods in `kube-system` with label `k8s-app=kube-dns`.
- **OR** (two separate `-` list items): `- namespaceSelector: ...` / `- podSelector: ...` → accidentally opens egress to **ALL** pods in `kube-system` AND all `kube-dns`-labeled pods anywhere!

### Security Implications & Rollout/Rollback
- **Rollout:** Start in an isolated namespace or use **Cilium Hubble / Calico Flow Logs** to observe actual traffic before attaching `default-deny-all`.
- **Rollback:** `kubectl delete networkpolicy default-deny-all -n <ns>` takes effect within seconds (no pod restart required).
- **Security Implication:** `NetworkPolicy` is L3/L4 only (IP/CIDR/Port/Namespace/Pod labels). It does **not** enforce L7 HTTP method/path authorization or mTLS identity encryption—pair with a service mesh (Istio / Cilium Mesh / Linkerd) for mTLS and L7 policy.

---

## Companion Executable Config
- [`k8s-zero-trust-namespace-baseline.yaml`](./k8s-zero-trust-namespace-baseline.yaml) — Complete hardened namespace combining PSA, LimitRange, ResourceQuota, ServiceAccount, and NetworkPolicy.

## References
- [Kubernetes Pod Security Standards](https://kubernetes.io/docs/concepts/security/pod-security-standards/)
- [Kubernetes Resource Quotas](https://kubernetes.io/docs/concepts/policy/resource-quotas/)
- [Kubernetes Network Policies](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
- [Kubernetes RBAC Good Practices](https://kubernetes.io/docs/concepts/security/rbac-good-practices/)

## Interview Questions (Senior / Principal)
1. **Why can't `ResourceQuota` alone prevent noisy-neighbor latency issues?** *(Answer: Quota bounds aggregate namespace requests/limits, not per-container CPU throttling, node I/O bandwidth, shared DNS CoreDNS load, or cross-AZ egress saturation.)*
2. **A team applies a valid `NetworkPolicy` to deny egress to port 5432, yet pods still connect. What are the top 3 causes?** *(Answer: CNI doesn't enforce NetworkPolicy; policies are additive so another NetworkPolicy allows it; YAML selector indentation created an OR instead of AND or selected the wrong label.)*
3. **Should you apply `LimitRange` defaults silently or reject missing requests/limits via admission policy?** *(Answer: For strict prod namespaces, reject missing requests via Gatekeeper/Kyverno so teams own their capacity sizing in Git; use `LimitRange` defaults only in dev/sandbox namespaces or to avoid blocking Helm charts with safe fallbacks.)*
4. **How do you migrate a legacy cluster with 100+ microservices from no PSA to `restricted` without an outage?** *(Answer: Phase 1 enable `audit=restricted` & `warn=restricted` to collect violation logs; Phase 2 build dashboard + PR checks; Phase 3 remediate top offenders by updating Dockerfiles to non-root & adding `securityContext`; Phase 4 flip `enforce=baseline` then `enforce=restricted` namespace-by-namespace with tracked time-bound exemptions.)*
