# Production Troubleshooting University — Kubernetes & Managed Clusters (AKS / EKS / GKE)

> **Level 3–5 · Module 22.3** · Comprehensive 11-part failure playbooks for every critical Kubernetes production outage: memory leaks, OOMKilled, CPU throttling, CrashLoopBackOff, ImagePullBackOff, Pending pods, node pressure, CoreDNS, cert expiry, Ingress 5xx, failed probes, PVC/CSI storage, HPA storms, NetworkPolicy drops, and control-plane/etcd outages.

---

## Quick Triage Matrix (Symptoms → First Command → Root Layer)

| Symptom | First Command | Primary Root Layer |
| :--- | :--- | :--- |
| `CrashLoopBackOff` / Exit `137` | `kubectl logs <pod> --previous` + `describe pod` | OOMKilled, bad config, failed livenessProbe |
| `ImagePullBackOff` | `kubectl describe pod <pod>` | ACR/ECR auth, missing tag, network/firewall |
| `Pending` pods | `kubectl describe pod <pod>` (Events) | Requests too large, taints, zone/PVC mismatch, subnet IPs |
| High p99 latency, low CPU % | Check `container_cpu_cfs_throttled_periods_total` | CPU limit throttling |
| `502` / `503` / `504` on Ingress | `kubectl get endpoints <svc>` + Ingress logs | Selector mismatch, readinessProbe, upstream timeout |
| `MemoryPressure` / `DiskPressure` | `kubectl describe node <node>` | Unbounded logs, `emptyDir` fill, missing limits |
| Intermittent DNS errors | `kubectl logs -n kube-system -l k8s-app=kube-dns` | CoreDNS overload, `ndots:5` query amplification |
| PVC stuck `Pending` / `Multi-Attach` | `kubectl describe pvc <pvc>` | RWO disk attached to another node, wrong StorageClass |
| HPA stuck `<unknown>` | `kubectl describe hpa <hpa>` | Metrics Server missing or missing `resources.requests.cpu` |

---

## Failure Group A: Memory Leaks, OOMKilled, CPU Throttling & CrashLoopBackOff

### 1. Symptoms & Business Impact
- Pods restart repeatedly (`CrashLoopBackOff`) with `Last State: Terminated, Reason: OOMKilled, Exit Code: 137`.
- Latency jumps from 40ms to 1,800ms even while average CPU sits below 40% (CFS CPU throttling).
- **Business Impact:** Error budget burn, dropped requests, cascading timeouts to upstream gateways.

### 2. Possible Root Causes
- Slow heap/cache/connection leak accumulating across hours or days until crossing `limits.memory`.
- Aggressive `limits.cpu` (e.g., `200m`) throttling multi-threaded Java/Node bursts via Linux CFS quotas (`100ms` period).
- `livenessProbe` hitting a slow downstream database, causing kubelet to kill healthy-but-busy pods.

### 3. How to Identify the Problem
Inspect sawtooth memory growth curve in Prometheus/Grafana and CFS throttled period ratio.

### 4. Commands & Tools to Investigate
```bash
kubectl get pods -A --field-selector=status.phase!=Running
kubectl describe pod <POD> -n <NS>
kubectl logs <POD> -n <NS> --previous --tail=200
kubectl top pod <POD> -n <NS> --containers

# PromQL diagnostics (copy into Grafana / Prometheus)
# 1. CPU throttling ratio (>0.25 = noticeable latency!)
# sum(rate(container_cpu_cfs_throttled_periods_total{namespace="<NS>"}[5m])) by (pod)
#   / sum(rate(container_cpu_cfs_periods_total{namespace="<NS>"}[5m])) by (pod)
# 2. Memory near limit (>85%)
# container_memory_working_set_bytes{namespace="<NS>"} / kube_pod_container_resource_limits{resource="memory",namespace="<NS>"}
```

### 5. How to Interpret Output
- `Reason: OOMKilled, Exit Code: 137` → working-set bytes exceeded cgroup memory limit.
- Throttled ratio `> 0.25` → bursty app paused by CFS quota inside each 100ms window despite low *average* CPU.

### 6. Step-by-Step Diagnosis
1. Confirm blast radius (`kubectl get deploy -n <NS>`).
2. Pull `--previous` logs and heap/pprof snapshot **before** restarting.
3. Inspect `livenessProbe` vs. `readinessProbe` vs. `startupProbe` timeouts and dependencies.
4. Check `resources.requests` vs. `limits` ratios and JVM `-XX:MaxRAMPercentage`.

### 7. Immediate Mitigation
- Roll back offending release via Argo CD / `kubectl rollout undo deploy/<APP> -n <NS>`.
- Remove overly tight CPU limits only for latency-critical workloads after confirming node headroom & requests.

### 8. Permanent Resolution
- Fix memory leak in application code; add `startupProbe` for slow-booting apps.
- Keep `livenessProbe` dependency-free (process alive check only); put DB/Redis checks in `readinessProbe`.
- Size Java/Go/Python runtime memory flags strictly below `limits.memory`.

### 9. Preventive Controls & Alerts
- Alert: `KubePodCrashLooping` (`rate(kube_pod_container_status_restarts_total[15m]) * 60 * 5 > 0`).
- Alert: `OOMKilled` count > 0 in 10m; CPU throttling ratio > 25% for 10m.

### 10. Realistic Production Incident Scenario
A Spring Boot Java 21 service migrated from VMs keeps getting `OOMKilled` 18 hours after every deploy with `limits.memory: 2Gi`. Memory graphs reveal a steady linear climb from `1.1Gi` → `2.0Gi` caused by an unbounded in-memory cache map. Team captures heap dump via `jcmd`, ships TTL eviction + `MaxRAMPercentage=70`, and adds proactive >85% memory alerting.

### 11. RCA & Interview Questions
- **Q1:** Why can a pod have low average CPU (30%) yet severe p99 latency spikes?
- **Q2:** Why should `livenessProbe` NEVER call downstream databases?

---

## Failure Group B: Pending Pods, Node Pressure, Storage (PVC/CSI) & HPA Issues

### 1. Symptoms & Business Impact
- Deployments hang in `Pending` even when cluster dashboard shows 50% idle CPU.
- Nodes become `NotReady`, taint `MemoryPressure`/`DiskPressure`, and evict workloads.
- Pods fail to mount volumes (`Multi-Attach error for volume`), or HPA shows `<unknown>/70%`.

### 2. Possible Root Causes
- **Pending with spare CPU:** Unmatched `nodeSelector`/`affinity`/taints, **subnet IP exhaustion** (flat Azure CNI / AWS VPC CNI), `ResourceQuota` cap hit, or `PVC` bound to a different Availability Zone!
- **Node Pressure:** Missing container memory limits, noisy-neighbor log spam filling `/var/log`, or unbounded `emptyDir`.
- **Storage (`Multi-Attach`):** `ReadWriteOnce` managed disk still attached to old node during rolling update (`Recreate` vs `RollingUpdate`).
- **HPA stuck:** Missing `resources.requests.cpu` or broken `metrics-server`.

### 3. Commands & Tools to Investigate
```bash
kubectl describe pod <PENDING_POD> -n <NS>
kubectl describe nodes | grep -A 6 -E "Taints:|Conditions:|Allocated resources:"
kubectl get pvc,pv -n <NS>
kubectl describe pvc <PVC> -n <NS>
kubectl get resourcequota,limitrange -n <NS>
kubectl describe hpa <HPA> -n <NS>
kubectl top nodes
```

### 4. How to Interpret Output
- `0/12 nodes are available: 12 node(s) had untolerated taint` → missing toleration (e.g., GPU pool).
- `volume node affinity conflict` → Pod scheduled in Zone B while disk lives in Zone A.
- `exceeded quota` → namespace `ResourceQuota` blocked scheduling (see Policy University!).
- `failed to get cpu utilization: missing request for cpu` → HPA cannot compute percentage!

### 5. Step-by-Step Diagnosis
1. Always read the bottom **Events** section of `kubectl describe pod`.
2. Verify `ResourceQuota`, taints/tolerations, topology spread constraints, and PVC zone.
3. Check cluster autoscaler logs (`kube-system`) for subnet IP exhaustion or cloud quota limits.

### 6. Immediate Mitigation
- Temporarily drain/cordon pressured node (`kubectl cordon <node>` → `kubectl drain <node> --ignore-daemonsets --delete-emptydir-data`).
- Switch stateful single-disk Deployment strategy to `Recreate` or use `StatefulSet` + `ReadWriteMany` (Azure Files / EFS) where genuinely shared.

### 7. Permanent Resolution
- Enable **Azure CNI Overlay / Cilium** to eliminate subnet IP exhaustion.
- Enforce `resources.requests` + `LimitRange` + `ResourceQuota` per team namespace.
- Configure **PodDisruptionBudgets (PDB)** so maintenance never wipes out all replicas.

### 8. Preventive Controls & Alerts
- Alert on `Pending` pods > 5 min, `DiskPressure`/`MemoryPressure` True, PVC utilization > 80%, and HPA maxed at `maxReplicas`.

### 9. Realistic Production Incident Scenario
During a traffic surge, 25 new pods stay `Pending`. Cluster CPU utilization reads 42%. `kubectl describe pod` reveals **Insufficient cpu** caused by **over-sized `requests.cpu: 2`** reserved by idle pods (requested vs. actual usage mismatch!). Right-sizing requests restores instant scheduling and saves 35% node spend.

### 10. RCA & Interview Questions
- **Q1:** Give 5 distinct reasons a pod stays `Pending` when nodes show free CPU.
- **Q2:** Why does a `ReadWriteOnce` PVC cause `Multi-Attach error` during a RollingUpdate?

---

## Failure Group C: CoreDNS, Ingress 5xx, Cert Expiry, NetworkPolicy & Control-Plane/etcd Outages

### 1. Symptoms & Business Impact
- External traffic gets `502`/`503`/`504` or TLS browser warnings (`ERR_CERT_DATE_INVALID`).
- Service-to-service calls drop silently after applying a `NetworkPolicy`.
- `kubectl` returns `Unable to connect to the server` or `etcdserver: request timed out`.

### 2. Possible Root Causes
- **CoreDNS / `ndots:5`:** Every external lookup fires 5–10 redundant search-domain queries, overloading CoreDNS replicas.
- **Ingress 502/503/504:** Wrong Service `targetPort` / selector (empty `Endpoints`), failing `readinessProbe`, or backend taking longer than gateway idle timeout.
- **Cert expiry:** cert-manager HTTP-01/DNS-01 challenge blocked or secret not reloaded.
- **NetworkPolicy:** Default-deny ingress/egress applied without allowing **UDP/TCP port 53** to `kube-dns`!
- **Control-plane / etcd:** Managed tier exhausted (AKS Free tier under heavy churn), API server webhook deadlock (`failurePolicy: Fail` blocking `kube-system`), or etcd disk IOPS starvation (self-managed).

### 3. Commands & Tools to Investigate
```bash
# DNS & NetworkPolicy triage
kubectl get svc,endpoints <SVC> -n <NS>
kubectl logs -n kube-system -l k8s-app=kube-dns --tail=100
kubectl run netdebug --rm -it --image=nicolaka/netshoot -n <NS> -- nslookup <SVC>

# Ingress & TLS Cert triage
kubectl describe ingress -n <NS>
kubectl get certificate,order,challenge -A
kubectl get secret <TLS_SECRET> -n <NS> -o jsonpath='{.data.tls\.crt}' | base64 -d | openssl x509 -noout -dates

# Control plane & webhooks (danger check!)
kubectl get validatingwebhookconfigurations,mutatingwebhookconfigurations
kubectl get --raw='/readyz?verbose'
```

### 4. How to Interpret Output
- `Endpoints: <none>` → Service selector does **not** match Pod labels!
- `netdebug` works in Namespace A but times out in Namespace B → `NetworkPolicy` blocking traffic (check port 53 egress too!).
- Webhook pointing to unreachable pod with `failurePolicy: Fail` → **total namespace/cluster deploy freeze**.

### 5. Step-by-Step Diagnosis
1. Verify `Service` → `Endpoints` → `Pod readiness` → `Container port`.
2. Test DNS directly inside the affected namespace.
3. Inspect `ValidatingWebhookConfiguration` exclusions (`kube-system` must ALWAYS be excluded!).

### 6. Immediate Mitigation
- For webhook deadlock blocking recovery: temporarily patch webhook `namespaceSelector` to exclude `kube-system` or flip to `Ignore` while recovering (document emergency change!).
- Renew expired TLS certificate secret and force Ingress reload.

### 7. Permanent Resolution
- Scale CoreDNS with `NodeLocal DNSCache` / HPA + verify `ndots` tuning for heavy external API callers.
- Upgrade production AKS clusters to **Standard/Uptime SLA tier** (never Free tier in Prod).
- Always allow UDP/TCP `53` in baseline `NetworkPolicy` egress templates.

### 8. Preventive Controls & Alerts
- Alert on `certmanager_certificate_expiration_timestamp_seconds < 21 days`, CoreDNS SERVFAIL/latency > 100ms, Ingress 5xx > 1%, and webhook rejection spikes.

### 9. Realistic Production Incident Scenario
An SRE rolls out a `default-deny-egress` NetworkPolicy to a payments namespace on Friday afternoon. Immediately **every** pod loses access to both internal APIs and Azure Key Vault — not because IPs were wrong, but because **UDP/TCP 53 to CoreDNS was forgotten**! Adding the explicit DNS egress rule restores full traffic within 2 minutes.

### 10. RCA & Interview Questions
- **Q1:** Why must baseline `NetworkPolicy` templates always allow egress to port 53?
- **Q2:** How can a misconfigured ValidatingWebhook cause a cluster-wide outage?

---

## Practical Self-Check Exercise
Run the companion free local lab: [`Lab 04 — Kubernetes Failure Injection & Debug Lab`](../labs/04-k8s-failure-injection-and-debug-lab.md).

## Official References
- Kubernetes Troubleshooting Applications: https://kubernetes.io/docs/tasks/debug/debug-application/
- CoreDNS / Kubernetes DNS Debugging: https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/
- Azure AKS Diagnostics & Troubleshooting: https://learn.microsoft.com/en-us/troubleshoot/azure/azure-kubernetes/
- Google GKE & AWS EKS Troubleshooting: https://docs.aws.amazon.com/eks/latest/userguide/troubleshooting.html
