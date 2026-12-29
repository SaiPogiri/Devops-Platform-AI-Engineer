# Lab 04 — Kubernetes Failure Injection & Diagnostic Lab (`kind`, $0 Local Cost)

> **Status:** `Needs Hands-On Validation` — designed for a free local `kind` cluster on Linux, macOS, or Windows (WSL2). No cloud account required.

## Learning Goals
Practice diagnosing and fixing the 5 most common production Kubernetes pod failures:
1. `ImagePullBackOff`
2. `OOMKilled` (Exit Code 137)
3. Failing `readinessProbe` / `livenessProbe` (`CrashLoopBackOff`)
4. Broken `Service` selector (`Endpoints: <none>`)
5. `NetworkPolicy` accidentally blocking DNS egress

## Prerequisites
- Docker Desktop or Docker Engine (`docker version`)
- `kubectl` CLI
- `kind` CLI (`kind version`)
- ~2 GiB free RAM

## 1. Setup Local Cluster
```bash
kind create cluster --name debug-lab
kubectl create namespace lab-breakfix
kubectl config set-context --current --namespace=lab-breakfix
```
*Expected Output:* `cluster "debug-lab" created`, `namespace/lab-breakfix created`.

## 2. Deploy Deliberately Broken Workloads
Save as `broken-lab.yaml` and apply:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: broken-image
spec:
  replicas: 1
  selector:
    matchLabels: { app: broken-image }
  template:
    metadata:
      labels: { app: broken-image }
    spec:
      containers:
        - name: web
          image: nginx:does-not-exist-999
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: broken-oom
spec:
  replicas: 1
  selector:
    matchLabels: { app: broken-oom }
  template:
    metadata:
      labels: { app: broken-oom }
    spec:
      containers:
        - name: stress
          image: python:3.12-alpine
          command: ["python", "-c", "x = 'a' * (80 * 1024 * 1024); import time; time.sleep(60)"]
          resources:
            requests: { memory: "16Mi" }
            limits: { memory: "32Mi" }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: broken-probe
spec:
  replicas: 1
  selector:
    matchLabels: { app: broken-probe }
  template:
    metadata:
      labels: { app: broken-probe }
    spec:
      containers:
        - name: nginx
          image: nginx:1.27-alpine
          ports: [{ containerPort: 80 }]
          readinessProbe:
            httpGet: { path: /wrong-health-path, port: 80 }
            initialDelaySeconds: 2
            periodSeconds: 3
          livenessProbe:
            httpGet: { path: /wrong-health-path, port: 80 }
            initialDelaySeconds: 4
            periodSeconds: 3
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-backend
spec:
  replicas: 1
  selector:
    matchLabels: { app: web-backend }
  template:
    metadata:
      labels: { app: web-backend }
    spec:
      containers:
        - name: nginx
          image: nginx:1.27-alpine
---
apiVersion: v1
kind: Service
metadata:
  name: web-svc
spec:
  selector:
    app: web-backnd   # Intentional typo!
  ports:
    - port: 80
      targetPort: 80
```

```bash
kubectl apply -f broken-lab.yaml
sleep 20
kubectl get pods,svc,endpoints
```

*Expected Broken Output:*
- `broken-image-*`: `ImagePullBackOff` / `ErrImagePull`
- `broken-oom-*`: `OOMKilled` → `CrashLoopBackOff`
- `broken-probe-*`: `0/1 Running` then restarting (`Liveness probe failed: HTTP probe failed with statuscode: 404`)
- `endpoints/web-svc`: `<none>`

## 3. Diagnostic Exercises (Investigate Before Fixing!)
1. **Exercise A (`broken-image`):** Run `kubectl describe pod -l app=broken-image | tail -n 15`. Confirm the exact event message.
2. **Exercise B (`broken-oom`):** Run `kubectl describe pod -l app=broken-oom | grep -A 8 "Last State"`. Verify `Reason: OOMKilled` and `Exit Code: 137`.
3. **Exercise C (`broken-probe`):** Run `kubectl describe pod -l app=broken-probe | grep -i probe`. Confirm HTTP `404` on `/wrong-health-path`.
4. **Exercise D (`web-svc`):** Compare `kubectl get svc web-svc -o jsonpath='{.spec.selector}'` with `kubectl get pods -l app=web-backend --show-labels`.

## 4. Fix & Verify
```bash
# Fix A: Pin valid image tag
kubectl set image deploy/broken-image web=nginx:1.27-alpine

# Fix B: Give container enough memory (128Mi)
kubectl set resources deploy/broken-oom -c=stress --requests=memory=64Mi --limits=memory=128Mi

# Fix C: Patch probe path to '/'
kubectl patch deploy/broken-probe --type=json -p='[
  {"op":"replace","path":"/spec/template/spec/containers/0/readinessProbe/httpGet/path","value":"/"},
  {"op":"replace","path":"/spec/template/spec/containers/0/livenessProbe/httpGet/path","value":"/"}
]'

# Fix D: Correct selector typo
kubectl patch svc web-svc -p '{"spec":{"selector":{"app":"web-backend"}}}'

# Verify all pods Ready & Endpoints populated
kubectl wait --for=condition=Ready pod --all --timeout=90s
kubectl get pods,endpoints
```
*Expected Verification Output:* All 4 deployments show `1/1 Ready`, and `endpoints/web-svc` shows `<pod-ip>:80`.

## 5. Cleanup
```bash
kind delete cluster --name debug-lab
rm -f broken-lab.yaml
```

## Optional Advanced Challenge
Install **Calico** or **Cilium** into a new `kind` cluster (`disableDefaultCNI: true`), apply `default-deny-all` `NetworkPolicy` from Module 23 without `allow-dns-egress`, run `kubectl run test --rm -it --image=busybox:1.36 -- nslookup kubernetes.default`, watch DNS hang/timeout, then apply `allow-dns-egress` and verify resolution completes in `< 10ms`.
