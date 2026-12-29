# Lab 01 — Local Kubernetes Troubleshooting Drill (`CrashLoopBackOff`, `OOMKilled`, `Pending`, `DNS`)

**Cost Warning:** **Free / Local Only** — runs inside Docker via `kind` (or `k3d`). Zero Azure spend.

## 1. Objective
Reproduce and diagnose the four most common Kubernetes/AKS interview failure scenarios locally using real `kubectl` workflows.

## 2. Prerequisites
- Docker Desktop / Docker Engine running locally
- `kind` (https://kind.sigs.k8s.io/) and `kubectl` installed
- ~2 GB free RAM

## 3. Architecture
```mermaid
flowchart LR
  CLI[kubectl] --> Kind[Local kind Cluster]
  Kind --> NS[Namespace: lab-debug]
  NS --> OOM[oom-app: Exit 137]
  NS --> Pending[pending-app: Unschedulable Taint/Request]
  NS --> BadImg[bad-image-app: ImagePullBackOff]
  NS --> DNS[dns-debug busybox Pod]
```

## 4. Step-by-Step Implementation

### Create cluster & namespace
```bash
kind create cluster --name devops-lab
kubectl create namespace lab-debug
```

### Scenario A — Trigger `OOMKilled` (Exit Code 137)
```yaml
# oom-pod.yaml
apiVersion: v1
kind: Pod
metadata:
  name: oom-demo
  namespace: lab-debug
spec:
  restartPolicy: Always
  containers:
    - name: mem-hog
      image: python:3.12-slim
      command: ["python", "-c", "x = 'a' * (120 * 1024 * 1024)"]
      resources:
        requests:
          memory: "32Mi"
        limits:
          memory: "64Mi"
```

### Scenario B — Trigger `Pending` (Unschedulable Request)
```yaml
# pending-pod.yaml
apiVersion: v1
kind: Pod
metadata:
  name: pending-demo
  namespace: lab-debug
spec:
  containers:
    - name: app
      image: nginx:1.27-alpine
      resources:
        requests:
          cpu: "64"
```

### Scenario C — Trigger `ImagePullBackOff`
```bash
kubectl run bad-image-demo -n lab-debug --image=nginx:nonexistent-tag-999
```

### Apply & observe
```bash
kubectl apply -f oom-pod.yaml -f pending-pod.yaml
sleep 15
kubectl get pods -n lab-debug
```

## 5. Expected Output & Validation
- `oom-demo` transitions to `OOMKilled` / `CrashLoopBackOff`; `kubectl describe pod oom-demo -n lab-debug` shows `Exit Code: 137`.
- `pending-demo` stays `Pending`; Events show `Insufficient cpu`.
- `bad-image-demo` enters `ErrImagePull` → `ImagePullBackOff`.
- Verify DNS:
  ```bash
  kubectl run dns-check -n lab-debug --rm -it --restart=Never --image=busybox:1.36 -- nslookup kubernetes.default.svc.cluster.local
  ```

## 6. Troubleshooting Notes
- Always pass `--previous` to `kubectl logs` after a crash restart.
- Check Events (`--sort-by=.lastTimestamp`) before guessing at YAML diffs.

## 7. Cleanup
```bash
kubectl delete namespace lab-debug
kind delete cluster --name devops-lab
```

## 8. Related Interview Questions
- How do you differentiate `Exit Code 137` vs `143` vs `1`?
- Why does JVM `-Xmx` alone fail to prevent container `OOMKilled`?
- What causes `Pending` pods even when cluster CPU looks idle? (Taints, PVC zones, Pod IP exhaustion!)
