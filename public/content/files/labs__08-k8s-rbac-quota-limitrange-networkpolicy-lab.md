# Lab 08 — Kubernetes Native Policy Lab: RBAC, ResourceQuota, LimitRange & NetworkPolicy ($0 Local)

> **Status:** `Needs Hands-On Validation` — runs locally on `kind` ($0 cloud cost). Note: `NetworkPolicy` enforcement requires a policy-enforcing CNI (**Cilium** or **Calico** — default `kindnet` accepts YAML without enforcing packets!).

## Learning Goals
1. Test least-privilege **RBAC** with `kubectl auth can-i` positive/negative matrices.
2. Trigger and fix **`ResourceQuota`** pod rejection when containers omit limits.
3. Verify **`LimitRange`** default injection and `maxLimitRequestRatio` rejection.
4. Reproduce the classic **`NetworkPolicy` DNS outage** and the **AND-vs-OR YAML selector bug**.

## Prerequisites
- Docker + `kubectl` + `kind` + `helm` (for Cilium/Calico on NetworkPolicy part)

## Part 1 — Cluster Setup (With Cilium CNI Option)
```bash
cat <<'EOF' > kind-cilium.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
networking:
  disableDefaultCNI: true
nodes:
  - role: control-plane
  - role: worker
EOF

kind create cluster --name native-policy-lab --config kind-cilium.yaml

# Install Cilium CNI so NetworkPolicy rules are ACTUALLY enforced!
helm repo add cilium https://helm.cilium.io/ && helm repo update
helm install cilium cilium/cilium --namespace kube-system \
  --set ipam.mode=kubernetes --wait

kubectl create namespace app-team
```

## Part 2 — RBAC Positive & Negative Matrix
```bash
cat <<'EOF' | kubectl apply -f -
apiVersion: v1
kind: ServiceAccount
metadata:
  name: config-reader-sa
  namespace: app-team
automountServiceAccountToken: false
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: read-app-flags
  namespace: app-team
rules:
  - apiGroups: [""]
    resources: ["configmaps"]
    resourceNames: ["app-flags"]
    verbs: ["get"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: read-app-flags-binding
  namespace: app-team
subjects:
  - kind: ServiceAccount
    name: config-reader-sa
    namespace: app-team
roleRef:
  kind: Role
  name: read-app-flags
  apiGroup: rbac.authorization.k8s.io
EOF

# Positive test (expect: yes)
kubectl auth can-i get configmap/app-flags -n app-team --as=system:serviceaccount:app-team:config-reader-sa
# Negative tests (expect: no)
kubectl auth can-i get secrets -n app-team --as=system:serviceaccount:app-team:config-reader-sa
kubectl auth can-i list configmaps -n app-team --as=system:serviceaccount:app-team:config-reader-sa
kubectl auth can-i get configmap/app-flags -n default --as=system:serviceaccount:app-team:config-reader-sa
```

## Part 3 — ResourceQuota & LimitRange (Deliberately Broken Test!)
```bash
cat <<'EOF' | kubectl apply -f -
apiVersion: v1
kind: ResourceQuota
metadata:
  name: app-quota
  namespace: app-team
spec:
  hard:
    requests.cpu: "1"
    limits.memory: "1Gi"
    pods: "3"
EOF

# Deliberately broken: pod omits limits.memory while quota enforces it!
kubectl run no-limits -n app-team --image=nginx:1.27-alpine
```
*Expected Error:* `pods "no-limits" is forbidden: failed quota: app-quota: must specify limits.memory=...`

Now add `LimitRange` (default injection + `maxLimitRequestRatio`):
```bash
cat <<'EOF' | kubectl apply -f -
apiVersion: v1
kind: LimitRange
metadata:
  name: app-defaults
  namespace: app-team
spec:
  limits:
    - type: Container
      default: { cpu: "250m", memory: "256Mi" }
      defaultRequest: { cpu: "100m", memory: "128Mi" }
      maxLimitRequestRatio: { cpu: "4", memory: "2" }
EOF

# Positive test: succeeds using injected defaults!
kubectl run with-defaults -n app-team --image=nginx:1.27-alpine
kubectl get pod with-defaults -n app-team -o jsonpath='{.spec.containers[0].resources}'

# Negative test: ratio 10x > 4x CPU rejected!
kubectl run bad-ratio -n app-team --image=nginx:1.27-alpine \
  --overrides='{"spec":{"containers":[{"name":"bad-ratio","image":"nginx:1.27-alpine","resources":{"requests":{"cpu":"50m","memory":"128Mi"},"limits":{"cpu":"500m","memory":"256Mi"}}}]}}'
```

## Part 4 — NetworkPolicy DNS Break/Fix & AND-vs-OR Pitfall
```bash
# Apply default-deny egress WITHOUT DNS allow (deliberate outage!)
cat <<'EOF' | kubectl apply -f -
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all-egress
  namespace: app-team
spec:
  podSelector: {}
  policyTypes: [Egress]
EOF

# Verify DNS hangs/fails!
kubectl run dns-test -n app-team --rm -it --restart=Never --image=busybox:1.36 -- nslookup kubernetes.default

# Fix: SINGLE list item = AND (kube-system namespace AND kube-dns pod label)
cat <<'EOF' | kubectl apply -f -
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns-egress
  namespace: app-team
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }
EOF

# Verify DNS now resolves!
kubectl run dns-test -n app-team --rm -it --restart=Never --image=busybox:1.36 -- nslookup kubernetes.default
```
> **AND vs. OR Warning:** Putting a `-` before `podSelector:` splits it into two separate list entries (`OR`), accidentally permitting egress to **every** pod in `kube-system`!

## Cleanup
```bash
kind delete cluster --name native-policy-lab
rm -f kind-cilium.yaml
```

## Official References
- Kubernetes RBAC `auth can-i`: https://kubernetes.io/docs/reference/access-authn-authz/authorization/
- Kubernetes Limit Ranges: https://kubernetes.io/docs/concepts/policy/limit-range/
- Cilium Kind Quick Start: https://docs.cilium.io/en/stable/gettingstarted/k8s-install-default/
