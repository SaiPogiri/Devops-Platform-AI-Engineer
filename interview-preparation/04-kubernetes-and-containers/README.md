# 04 — Docker, Kubernetes & AKS Curriculum Hub

> **Level 2–3 · Core Platform Course** · Prerequisites: [`01-linux-and-os`](../01-linux-and-os/README.md), [`02-networking`](../02-networking/README.md).
> **Note:** Companion AKS manifests and local labs are flagged `Needs Hands-On Validation` until you execute them against your own `kind` / AKS cluster.

---

## 1. Learning Roadmap for This Module

Work through these files in order — from zero container knowledge to diagnosing production AKS clusters:

1. **Containers from Zero:** [`docker-from-zero-to-production.md`](./docker-from-zero-to-production.md) — images, containers, layers, multi-stage builds, non-root hardening.
2. **Hardened FastAPI AI Agent Manifests:** [`fastapi-ai-agent-manifests.yaml`](./fastapi-ai-agent-manifests.yaml) — real-world Deployment, Service, HPA, PDB, Workload Identity, and SecurityContext blueprint.
3. **AKS Architecture & Triage Playbook:** [`aks-production-troubleshooting.md`](./aks-production-troubleshooting.md) — node pools, Azure CNI Overlay/Cilium, Workload Identity, Key Vault CSI, probes, and runbooks.
4. **Hands-On Failure Injection Lab ($0 local):** [`Lab 01 — AKS Local Troubleshooting`](../labs/01-aks-local-troubleshooting-lab.md) & [`Lab 04 — K8s Failure Injection`](../labs/04-k8s-failure-injection-and-debug-lab.md).
5. **Deep Production Failure & Memory Leak Diagnosis:** Module [`22-production-troubleshooting-university`](../22-production-troubleshooting-university/03-kubernetes-and-managed-clusters.md) (`22.3`, `22.6` cgroups/OOM vs leak, `22.7` JVM/Node/Python heap dumps, `22.8` Prometheus/Grafana).

---

## 2. Kubernetes Core Architecture (Mental Model)

Every cluster separates **Control Plane** (the brain — managed for you by Azure AKS, AWS EKS, or Google GKE) from **Worker Nodes** (where your application containers actually run).

```mermaid
flowchart LR
  Dev[kubectl / Argo CD] --> API[kube-apiserver]
  API <--> ETCD[(etcd state store)]
  API <--> SCHED[kube-scheduler]
  API <--> CM[kube-controller-manager]
  API --> KUBELET[kubelet on Worker Node]
  KUBELET --> CRI[containerd runtime]
  CRI --> POD[Pod: 1+ Containers]
  SVC[Service / Ingress] --> POD
```

| Object | What It Does | Common Production Mistake |
| :--- | :--- | :--- |
| **Pod** | Smallest deployable unit (1+ co-located containers sharing IP & volumes) | Deploying naked Pods directly instead of a `Deployment` / `StatefulSet` |
| **Deployment** | Manages stateless replicas, rolling updates, and rollbacks | Using `:latest` tag or forgetting `readinessProbe` |
| **StatefulSet** | Gives ordered names, stable network IDs, and dedicated PVCs | Using a Deployment with `ReadWriteOnce` disks (causes `Multi-Attach` errors!) |
| **Service** | Stable virtual IP & DNS name routing to matching Pod labels | Selector typo → empty `Endpoints: <none>` → HTTP `502`/`503` |
| **Ingress / Gateway API** | Routes external HTTP/HTTPS traffic to internal Services with TLS | Forgetting external blackbox TLS expiry alerts |
| **ConfigMap / Secret** | Injects non-sensitive config / credentials (prefer Key Vault CSI + Workload ID!) | Storing plaintext production secrets in Git |
| **HPA / PDB** | Autoscales replicas / protects minimum availability during node drains | Omitting `requests.cpu` (HPA reads `<unknown>`) or omitting PDB during upgrades |

---

## 3. Essential Everyday `kubectl` Diagnostic Commands

```bash
# Cluster & node health
kubectl get nodes -o wide
kubectl describe nodes | grep -A 6 -E "Taints:|Conditions:|Allocated resources:"

# Workload & pod status across namespaces
kubectl get pods -A --field-selector=status.phase!=Running
kubectl describe pod <POD> -n <NS>
kubectl logs <POD> -n <NS> --previous --tail=100

# Verify Service-to-Pod wiring & DNS
kubectl get svc,endpoints <SVC> -n <NS>
kubectl get events -n <NS> --sort-by=.lastTimestamp | tail -n 25

# Safe rolling update check & instant rollback
kubectl rollout status deploy/<APP> -n <NS>
kubectl rollout undo deploy/<APP> -n <NS>
```

---

## 4. Common Beginner & Production Mistakes
1. **Confusing `requests` with `limits`:** The scheduler packs Pods using **`requests`**, while the Linux kernel enforces **`limits`** (OOMKill for memory, CFS throttling for CPU).
2. **Putting database checks in `livenessProbe`:** A brief DB blip makes kubelet restart every healthy pod simultaneously, turning a blip into a full outage. Put dependency checks in `readinessProbe`.
3. **Leaving `system` and `user` workloads on one node pool:** A noisy Java or AI batch job can starve CoreDNS and knock out the whole cluster.
4. **Forgetting `topologySpreadConstraints` or `PodDisruptionBudget`:** All replicas can land on one node or get drained at once during AKS patching.

---

## 5. Practical Self-Check Exercises
1. **Exercise 1:** Deploy `nginx:1.27-alpine` with `replicas: 2`, expose it via a `ClusterIP` Service, then intentionally break the Service selector by 1 character. Verify `kubectl get endpoints` returns `<none>` and fix it.
2. **Exercise 2:** Explain the exact role of `startupProbe`, `readinessProbe`, and `livenessProbe` for a Spring Boot app that takes 45 seconds to boot.
3. **Exercise 3:** Complete [`Lab 04 — Kubernetes Failure Injection & Debug Lab`](../labs/04-k8s-failure-injection-and-debug-lab.md) on a free local `kind` cluster.

## 6. Official References
- Kubernetes Concepts Overview: https://kubernetes.io/docs/concepts/
- Kubernetes Cheat Sheet (`kubectl`): https://kubernetes.io/docs/reference/kubectl/quick-reference/
- Azure Kubernetes Service (AKS) Documentation: https://learn.microsoft.com/en-us/azure/aks/
- Kubernetes Gateway API: https://gateway-api.sigs.k8s.io/
