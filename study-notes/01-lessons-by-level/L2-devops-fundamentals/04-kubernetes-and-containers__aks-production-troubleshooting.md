# 04 — AKS Architecture & Production Troubleshooting (Flagship Guide)

> **Module Status:** Partially Completed flagship deep dive. Full Docker internals and general Kubernetes workload chapters will follow in Phase 2.

---

## 1. What is AKS?
Azure Kubernetes Service (AKS) is Microsoft Azure's managed Kubernetes offering where Azure operates the control plane (`kube-apiserver`, `etcd`, `kube-scheduler`, `kube-controller-manager`) and you manage node pools, networking choices, workloads, upgrades, security, and observability.

## 2. Why It Exists & Problem Solved
Running production self-managed Kubernetes involves upgrading etcd, rotating control plane certificates, maintaining HA API servers, and integrating cloud identity/LB/storage manually. AKS offloads control-plane operations so platform engineers can focus on workload reliability, security, GitOps, and developer velocity.

## 3. Core Architecture & Components

```mermaid
flowchart TB
  User[Client / APIM] --> AGW[Azure Application Gateway / Ingress]
  AGW --> Svc[Kubernetes Service]
  subgraph CP["Azure-Managed Control Plane"]
    API[kube-apiserver]
    ETCD[etcd]
    SCHED[kube-scheduler]
    CM[kube-controller-manager]
  end
  subgraph Cluster["Customer-Managed Node Pools"]
    Sys[System Node Pool<br/>CoreDNS, metrics-server, Argo CD / system add-ons]
    UserPool[User Node Pool<br/>100+ Microservices]
    GPUPool[GPU Node Pool<br/>Tainted for AI/ML workloads]
  end
  API --> Sys
  API --> UserPool
  API --> GPUPool
  UserPool -. "Workload Identity (OIDC)" .-> KV[Azure Key Vault via CSI Driver]
  UserPool -. "Managed Identity / Role Assignment" .-> ACR[Azure Container Registry]
```

## 4. Key Terminology & Current Standards
- **System vs User Node Pool:** Keep cluster-critical pods (CoreDNS, tunneling, ingress controllers) isolated on System pools so runaway app memory spikes cannot starve cluster DNS.
- **Azure CNI Overlay / Powered by Cilium (Current) vs Kubenet (Legacy/Deprecated):** Overlay avoids burning a VNet IP for every pod by using a private pod CIDR inside the cluster. Flat Azure CNI gives every pod a VNet IP (risk: subnet IP exhaustion).
- **Workload Identity (Current) vs AAD Pod Identity (Retired):** Uses Kubernetes ServiceAccount projected OIDC tokens federated to a Microsoft Entra Managed Identity — zero static secrets.
- **Secrets Store CSI Driver:** Mounts Azure Key Vault secrets as files (and optionally syncs to K8s `Secret` objects) with optional rotation polling.
- **GPU Node Pools:** Provisioned with dedicated VM SKUs and **taints** (e.g., `nvidia.com/gpu=true:NoSchedule`) so regular microservices don't accidentally land on expensive GPU nodes.

---

## 5. Production Diagnostic Flowchart

```mermaid
flowchart TD
  Start[Workload or Service Issue in AKS] --> Nodes{Nodes Ready?}
  Nodes -- No --> NodeDiag[Check kubectl describe node,<br/>disk/memory pressure, VMSS, NSG, CNI]
  Nodes -- Yes --> PodPhase{Pod Status?}
  PodPhase -- Pending --> PendDiag[Events: Insufficient CPU/Mem,<br/>Taint/Toleration, PVC bind, IP exhaustion]
  PodPhase -- ImagePullBackOff --> ImgDiag[ACR AcrPull role, tag exists,<br/>Private Link/DNS, rate limit]
  PodPhase -- CrashLoopBackOff --> CrashDiag[Logs --previous, Exit Code 137 OOM<br/>vs 1 app error vs probe timeout]
  PodPhase -- Running but 502/503 --> NetDiag[Endpoints empty? Selector mismatch?<br/>Readiness failing? App GW health probe?]
```

---

## 6. Exact Troubleshooting Runbooks

### Runbook A: `CrashLoopBackOff` / `OOMKilled` (Exit Code 137)
**Investigation commands:**
```bash
kubectl get pods -n <namespace> -o wide
kubectl describe pod <pod-name> -n <namespace>
kubectl logs <pod-name> -n <namespace> --previous --tail=200
kubectl top pod <pod-name> -n <namespace> --containers
```
**Key signals:**
- **Exit Code `137` + `Reason: OOMKilled`:** Container exceeded `resources.limits.memory` (SIGKILL from Linux cgroup OOM killer). *Java/JVM note:* ensure container-aware heap settings (`-XX:MaxRAMPercentage=75.0`) so JVM heap + metaspace + native memory fit safely inside the limit.
- **Exit Code `143`:** Graceful `SIGTERM` (often liveness probe kill or deployment rollout).
- **Exit Code `1` / `2`:** Application startup error (bad env var, failed Key Vault CSI mount, DB unreachable).
- **Prevention:** Separate **startupProbe** (slow Java/AI boot) from **livenessProbe** (don't include downstream DB checks in liveness — causes cascading restart storms!).

### Runbook B: `ImagePullBackOff` / `ErrImagePull`
```bash
kubectl describe pod <pod-name> -n <namespace> | sed -n '/Events:/,$p'
az aks check-acr --resource-group <rg> --name <aks-name> --acr <acr-name>.azurecr.io
```
- **Common causes:** Missing `AcrPull` role assignment on the AKS kubelet managed identity, wrong image tag, Private Link / DNS resolution issue to private ACR, or deleted image digest.

### Runbook C: `Pending` Pods
```bash
kubectl describe pod <pod-name> -n <namespace> | sed -n '/Events:/,$p'
kubectl describe nodes | grep -A 5 "Allocated resources"
az network vnet subnet show --ids <subnet-id> --query "{prefix:addressPrefix,used:ipConfigurations[].id | length(@)}"
```
- **Common causes:** Insufficient CPU/memory requests, GPU/node taint without matching toleration, `nodeSelector` / topology spread mismatch, unbound `PVC`, Cluster Autoscaler max node limit reached, or **Azure CNI subnet IP exhaustion**.

### Runbook D: CoreDNS / Service Discovery Failures
```bash
kubectl get pods -n kube-system -l k8s-app=kube-dns -o wide
kubectl logs -n kube-system -l k8s-app=kube-dns --tail=100
kubectl run dns-debug --rm -it --restart=Never --image=busybox:1.36 -- nslookup kubernetes.default
```
- **Common causes:** CoreDNS pods starved on overloaded System pool, `ndots:5` causing 5× query amplification to upstream Azure DNS (`168.63.129.16`), broken NetworkPolicy blocking UDP/TCP 53, or custom DNS forwarder outage.

### Runbook E: Workload Identity / Key Vault CSI Failures
```bash
kubectl describe serviceaccount <sa-name> -n <namespace>
kubectl describe secretproviderclass <spc-name> -n <namespace>
kubectl logs -n kube-system -l app=secrets-store-csi-driver --tail=100
kubectl logs -n kube-system -l app=secrets-store-provider-azure --tail=100
```
- **Verify:** (1) `azure.workload.identity/use: "true"` label on pod template, (2) matching `client-id` annotation on ServiceAccount, (3) federated identity credential `issuer` and `subject` (`system:serviceaccount:<ns>:<sa>`) match exactly, (4) Key Vault RBAC role (`Key Vault Secrets User`) or Access Policy assigned, (5) Private Endpoint DNS resolving if Key Vault disables public access.

---

## 7. Valid Example: Hardened Workload with Workload Identity + Probes

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: <service-name>
  namespace: <namespace>
spec:
  replicas: 2
  selector:
    matchLabels:
      app: <service-name>
  template:
    metadata:
      labels:
        app: <service-name>
        azure.workload.identity/use: "true"   # Required for OIDC token projection
    spec:
      serviceAccountName: <workload-sa>
      securityContext:
        runAsNonRoot: true
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: app
          image: <acr-name>.azurecr.io/<service-name>:<immutable-tag>
          ports:
            - containerPort: 8080
          securityContext:
            allowPrivilegeEscalation: false
            capabilities:
              drop: ["ALL"]
          resources:
            requests:
              cpu: "200m"
              memory: "256Mi"
            limits:
              memory: "512Mi"
          startupProbe:
            httpGet:
              path: /health/startup
              port: 8080
            failureThreshold: 30
            periodSeconds: 5
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 8080
            periodSeconds: 10
          livenessProbe:
            httpGet:
              path: /health/live
              port: 8080
            periodSeconds: 15
```

> **Note:** Many production teams intentionally omit CPU `limits` to avoid Linux CFS throttling latency spikes while always setting accurate CPU `requests` and memory `requests == limits` for predictable `Guaranteed`/safe eviction behavior. Be ready to explain that trade-off!

---

## 8. Common Mistakes & Interview Counter-Questions
1. **Putting DB connectivity checks inside `livenessProbe`** → causes kubelet to restart every healthy pod during a brief DB blip (self-inflicted outage). Put downstream dependency checks in `readinessProbe`.
2. **Running workloads without `system` vs `user` node pool separation** → noisy neighbor kills CoreDNS.
3. **Forgetting `podDisruptionBudget` (PDB) + `topologySpreadConstraints`** → node pool upgrades drain all replicas simultaneously.
4. **Using `:latest` image tags** → breaks reproducibility, Argo CD drift visibility, and safe rollbacks.

## 9. Official Documentation
- AKS Documentation: https://learn.microsoft.com/en-us/azure/aks/
- AKS Workload Identity: https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview
- AKS Secrets Store CSI Driver: https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-driver
- AKS GPU Node Pools: https://learn.microsoft.com/en-us/azure/aks/gpu-cluster
- Kubernetes Debug Guide: https://kubernetes.io/docs/tasks/debug/
