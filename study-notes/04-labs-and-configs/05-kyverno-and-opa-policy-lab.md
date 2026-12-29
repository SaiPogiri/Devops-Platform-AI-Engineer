# Lab 05 — Kyverno & OPA Policy-as-Code Lab (`kind` + CLI, $0 Local Cost)

> **Status:** `Needs Hands-On Validation` — runs 100% locally with free open-source tools. No paid cloud subscription required.

## Learning Goals
1. Test Kubernetes **Pod Security Admission (PSA)** `restricted` mode.
2. Deploy **Kyverno** in `Audit` mode, inspect detective `PolicyReport` violations, then promote to `Enforce`.
3. Write and run **positive & negative unit tests** locally with `kyverno test` (or evaluate against real manifests).
4. Practice a safe **rollback** when a policy blocks an urgent deploy.

## Prerequisites
- Docker + `kubectl` + `kind`
- `helm` CLI
- Optional CLI: `kyverno` CLI (for offline unit tests without a cluster)

## 1. Create Local Cluster & Test Native PSA
```bash
kind create cluster --name policy-lab

cat <<'EOF' | kubectl apply -f -
apiVersion: v1
kind: Namespace
metadata:
  name: restricted-app
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/audit: restricted
EOF
```

### Negative Test (Must Fail)
```bash
kubectl run bad-pod -n restricted-app --image=nginx:1.27-alpine
```
*Expected Output:* Rejected by `PodSecurity "restricted:latest"` (`allowPrivilegeEscalation`, `unrestricted capabilities`, `runAsNonRoot`, `seccompProfile`).

### Positive Test (Must Pass)
```bash
cat <<'EOF' | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata:
  name: good-pod
  namespace: restricted-app
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 101
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: app
      image: nginxinc/nginx-unprivileged:1.27-alpine
      securityContext:
        allowPrivilegeEscalation: false
        capabilities:
          drop: ["ALL"]
EOF
```
*Expected Output:* `pod/good-pod created`.

## 2. Install Kyverno & Roll Out `Audit` → `Enforce`
```bash
helm repo add kyverno https://kyverno.github.io/kyverno/
helm repo update
helm install kyverno kyverno/kyverno -n kyverno --create-namespace --wait
```

Apply our repository's policy (starts safely in **`Audit`** mode!):
```bash
kubectl apply -f interview-preparation/23-policy-and-governance-university/kyverno-disallow-latest-and-root.yaml
```

Create a deliberately non-compliant pod in `default` namespace:
```bash
kubectl run latest-pod -n default --image=nginx:latest
sleep 15
kubectl get policyreport -n default -o yaml | grep -A 12 "result: fail"
```
*Expected Output:* Pod **IS created** (because mode is `Audit`), AND `PolicyReport` logs a detective **`fail`** result on `require-pinned-image-tag`!

## 3. Promote to `Enforce` & Verify Blocking
```bash
kubectl patch clusterpolicy disallow-latest-tag-and-root --type=merge \
  -p '{"spec":{"validationFailureAction":"Enforce"}}'

# Negative test: must now be REJECTED at admission!
kubectl run latest-pod-2 -n default --image=nginx:latest
```
*Expected Output:* `Error from server: admission webhook "validate.kyverno.svc-fail" denied the request: ... never ':latest'`.

## 4. Practice Safe Emergency Rollback
Simulate a P1 incident where an emergency rollback to `Audit` is needed:
```bash
kubectl patch clusterpolicy disallow-latest-tag-and-root --type=merge \
  -p '{"spec":{"validationFailureAction":"Audit"}}'
kubectl run hotfix-pod -n default --image=nginx:1.27-alpine
kubectl get pod hotfix-pod -n default
```

## 5. Verification Checklist
- [ ] PSA rejected `bad-pod` and accepted `good-pod`.
- [ ] Kyverno `Audit` allowed `latest-pod` while logging a violation in `PolicyReport`.
- [ ] Kyverno `Enforce` blocked `latest-pod-2`.
- [ ] Patching back to `Audit` restored deployment immediately without removing Kyverno.

## 6. Cleanup
```bash
kind delete cluster --name policy-lab
```

## Optional Advanced Challenge
Create a `kyverno-test.yaml` manifest testing `kyverno-disallow-latest-and-root.yaml` offline with `kyverno test .` against two fixture Pods (one `:latest` expecting `fail`, one pinned digest + `runAsNonRoot: true` expecting `pass`), and wire it into a GitHub Actions PR workflow.
