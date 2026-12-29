# Production Engineering Scenarios: Kubernetes & Platform Incidents (Scenarios 1–6)

> Each scenario walks through the exact Principal-level decision loop expected in real outages and L4/L5 technical interviews: **Investigation → Decisions & Trade-offs → Immediate Mitigation → Permanent Recovery → Prevention**. All scenarios are illustrative engineering drills — adapt commands and thresholds to your own environment.

---

## Scenario 1: Multi-Service Memory Leak After a Minor Platform Release

- **Situation:** 6 hours after releasing a shared observability SDK (`v2.4.0`) across 18 microservices in AKS, pods across 9 services begin climbing in RSS memory linearly (~80 MiB/hour) and OOMKilling every 4–6 hours. Checkout p99 latency spikes during restart storms.
- **Investigation:**
  1. Correlate deployment timestamps vs. `container_memory_working_set_bytes` across namespaces in Grafana.
  2. Confirm container restarts show `Last State: Terminated / Reason: OOMKilled (Exit Code 137)` (`kubectl describe pod`).
  3. Capture heap dumps / runtime profiles (`jcmd <pid> GC.heap_dump`, `py-spy`, `dotnet-dump`, or pprof) before kill threshold on one canary pod (move pod out of Service rotation by removing label `app=...` first so traffic isn't dropped).
  4. Compare retained object graph against baseline — reveals unbounded span-attribute buffer retained by `otel-sdk v2.4.0` when downstream collector returns HTTP 429.
- **Key Decisions & Trade-offs:**
  - *Option A:* Double `limits.memory` on all 9 services. **Rejected as sole fix** — only delays the OOMs and inflates node pool cost.
  - *Option B:* Roll back `otel-sdk` or disable the offending exporter via feature flag / ConfigMap immediately. **Chosen.**
- **Mitigation:** Temporarily bump memory limit by 25% on Tier-1 auth/checkout pods *solely* to buy 2 hours without restart storms, while disabling broken exporter via env/ConfigMap flag and performing staggered rolling restarts (`maxUnavailable: 0`).
- **Recovery:** Pin `otel-sdk` back to `v2.3.8` in central shared library / base image, rebuild affected services via GitOps, verify flat sawtooth memory curve over 12+ hours.
- **Prevention:** Add memory-slope saturation alert (`predict_linear(container_memory_working_set_bytes[2h], 4*3600) > kube_pod_container_resource_limits{resource="memory"}`), enforce 24-hour canary bake for shared SDK updates, and load-test collector backpressure.

---

## Scenario 2: Works in CI & Staging, Fails Immediately in Production

- **Situation:** A newly refactored Java/Node API passes 100% of unit, integration, and staging smoke tests. In production, the Deployment rolls out, every new Pod enters `CrashLoopBackOff`, and `maxUnavailable` stalls rollout (thankfully old ReplicaSet keeps traffic alive).
- **Investigation:**
  1. `kubectl logs -n prod deploy/orders-api --previous` → reveals `ConnectException / TLS handshake failure` or `Permission denied: /app/tmp`.
  2. Diff **environment parity** across 6 classic axes:
     - Image tag vs. digest (was staging running `:latest` built 2 days ago?)
     - `securityContext` (`readOnlyRootFilesystem: true`, `runAsNonRoot: true`, PSA `restricted` only enabled in prod!)
     - `NetworkPolicy` (default-deny egress only in prod!)
     - Env vars / Key Vault secrets / Workload Identity federated credential subject mismatch (`prod` namespace vs `staging` namespace!)
     - Resource limits (staging has 2Gi limit; prod has 512Mi causing JVM OOM on boot)
     - External egress / firewall / private DNS / WAF rules.
- **Key Decisions & Trade-offs:**
  - *Never* hot-patch prod Deployment manually to match staging or turn off `NetworkPolicy` / `readOnlyRootFilesystem`.
  - Roll back or pause Argo CD rollout, reproduce exact prod policy envelope in staging.
- **Mitigation:** `kubectl rollout undo deploy/orders-api -n prod` (or revert Git commit for Argo CD). Verify old pods serve 100% healthy traffic.
- **Recovery:** Fix missing `emptyDir` mount on `/tmp` (or add missing Key Vault secret / NetworkPolicy egress rule) in Git; test inside a staging namespace configured with **identical** PSA `restricted`, `NetworkPolicy`, and `readOnlyRootFilesystem`.
- **Prevention:** Promote immutable image **digests** (never rebuild per env); enforce identical policy baselines across Staging and Prod (`audit` never replaces parity testing); run smoke tests with prod-grade `securityContext` in CI (`kind` + Kyverno).

---

## Scenario 3: Cluster Shows Plenty of Free CPU, Yet Pods Are Stuck `Pending`

- **Situation:** An urgent batch job spawns 20 Pods requesting `500m` CPU each (`10 vCPU` total). Dashboard shows 35% average cluster CPU utilization (~28 vCPU idle). All 20 Pods remain `Pending`.
- **Investigation:**
  1. Run `kubectl describe pod <pending-pod> -n batch` → inspect `Events` from `default-scheduler`.
  2. Check ALL 6 scheduling blockers (not just raw CPU usage!):
     - **Requests vs. Usage:** Nodes may be 35% *actually used* but 96% **allocated by `requests.cpu`** (`kubectl describe nodes | grep -A 5 "Allocated resources"`).
     - **Memory exhaustion:** Pod requests `8Gi` RAM; no single node has `8Gi` allocatable remaining (bin-packing fragmentation!).
     - **`ResourceQuota` or `LimitRange`:** Namespace hit `pods: 80` or `limits.memory` quota!
     - **`nodeSelector` / `nodeAffinity` / `taints & tolerations`:** Batch pods require `sku=gpu` or `workload=batch`, which has zero matching nodes or reached autoscaler max node count.
     - **`topologySpreadConstraints` / `podAntiAffinity`:** Required anti-affinity allows max 1 pod per node and you only have 5 nodes.
     - **PVC / AZ mismatch:** Pod mounts a zone-locked disk (`eastus-1`), while free nodes exist only in `eastus-2`.
- **Key Decisions & Trade-offs:**
  - *Short-term:* Right-size inflated `requests.cpu` on idle pods OR temporarily raise Cluster Autoscaler `maxCount` / use Spot batch node pool.
  - *Avoid:* Deleting production pods randomly or dropping `topologySpreadConstraints` for stateful Tier-1 apps.
- **Mitigation:** Fix the exact constraint surfaced in `Events` (e.g., bump namespace quota or scale batch node pool with correct taint/label).
- **Recovery:** Reconcile requests against VPA / Prometheus p95 actual usage (`quantile_over_time(0.95, rate(container_cpu_usage_seconds_total[7d])[5m])`) and enable bin-packing / Karpenter-style consolidation.
- **Prevention:** Separate **usage** vs. **request allocation** panels in Grafana; alert when `kube_node_status_allocatable - sum(kube_pod_container_resource_requests)` shrinks below largest pod footprint; alert when pods stay `Pending > 5m`.

---

## Scenario 4: A New Security Policy Unexpectedly Blocks Production Deployments

- **Situation:** Platform Security flips a Kyverno/Gatekeeper policy (`require-non-root` + `verify-signed-images`) from `Audit` to `Enforce` at 10:00 AM. By 10:15 AM, 4 teams cannot roll out critical patches, and a vendor Helm chart (`ingress-nginx` / monitoring agent) fails to recreate evicted pods.
- **Investigation:**
  1. Check `kubectl get events -A --field-selector reason=FailedCreate` and webhook logs (`kubectl logs -n kyverno -l app.kubernetes.io/component=admission-controller`).
  2. Identify whether the block comes from: (a) unsigned legacy base images, (b) missing `runAsNonRoot` on initContainers/vendor charts, or (c) policy accidentally matching `kube-system` or admission controller's own namespace.
- **Key Decisions & Trade-offs:**
  - **Wrong choice:** Disable Kyverno/Gatekeeper cluster-wide permanently.
  - **Right choice:** Restore deployment velocity with the **narrowest possible rollback or exemption** while tracking permanent fixes.
- **Mitigation:** Flip only the offending policy rule back to `Audit` (`validationFailureAction: Audit`) via GitOps commit — *or* if only 1 critical hotfix is blocked, create a time-bound (24–48h) `PolicyException` scoped strictly to that namespace/Deployment with ticket + SecOps approval.
- **Recovery:** Pull `PolicyReport` violations, assign remediation PRs per team (add Cosign signing to release workflow; add `securityContext` overrides to vendor Helm values), re-validate in `Audit` → `Warn` for 7 days, then re-promote to `Enforce` wave by wave.
- **Prevention:** Never jump straight to `Enforce` without 14 days of zero-violation `Audit`/`Warn` history; maintain `exclude` guards for system/webhook namespaces; run `kyverno test` / `gator verify` against live production manifest snapshots in CI.

---

## Scenario 5: Expired TLS Certificate Causes Customer-Facing Outage

- **Situation:** At 02:14 UTC, mobile apps and API partners suddenly fail all HTTPS calls with `NET::ERR_CERT_DATE_INVALID` / `x509: certificate has expired`. Backend pods are all `Running 1/1` with 0% CPU spikes — internal HTTP health checks look green!
- **Investigation:**
  1. Reproduce from outside: `echo | openssl s_client -servername api.example.com -connect api.example.com:443 2>/dev/null | openssl x509 -noout -dates -issuer`.
  2. Trace where TLS terminates (CDN / WAF / Azure Application Gateway / Ingress NGINX / cert-manager `Secret`).
  3. Inspect `kubectl get certificate,certificaterequest,order,challenge -A` and `kubectl logs -n cert-manager deploy/cert-manager`.
  4. Common root causes: DNS-01 IAM/Managed Identity credential expired, HTTP-01 blocked by newly added `NetworkPolicy` or WAF rule, manual cert uploaded to Key Vault without auto-renewal alert, or Ingress controller didn't reload updated Secret.
- **Key Decisions & Trade-offs:**
  - *Fastest safe restore:* Manually trigger/import a valid renewed certificate into the terminating gateway/Secret immediately, **then** debug why automation failed.
- **Mitigation:** Bind valid replacement cert (via emergency DNS/ACME run or Key Vault cert import + reload Ingress/App Gateway), confirm `openssl s_client` shows new `notAfter` date and synthetic external checks turn green.
- **Recovery:** Fix the broken renewal pipeline (e.g., rotate DNS-01 Workload Identity, allow HTTP-01 path `/.well-known/acme-challenge/` through WAF/NetworkPolicy, enable Key Vault + cert-manager auto-sync).
- **Prevention:** External blackbox TLS probes (`probe_ssl_earliest_cert_expiry - time() < 86400 * 30` warning, `< 86400 * 7` page!). Never rely solely on internal HTTP `/healthz` probes! Run quarterly renewal fire drills.

---

## Scenario 6: Unexpected AKS Cloud Cost Spike (+65% in One Week)

- **Situation:** FinOps alerts that AKS subscription spend jumped from $18k/month to ~$30k/month run-rate over 7 days with no corresponding user traffic increase.
- **Investigation:**
  1. Break down Azure Cost Management / Kubecost / OpenCost by **resource meter**: Compute VMs, Managed Disks, Public IPs/Load Balancers, NAT Gateway/Egress Bandwidth, Log Analytics Ingestion!
  2. Top 5 real-world culprits:
     - **Log Analytics explosion:** Someone left `DEBUG` logging enabled in prod across 100 microservices (classic $10k/week surprise!).
     - **Runaway HPA / Autoscaler:** Memory leak or bad HPA target (`averageUtilization: 20%`) pinned node pools at `maxCount`.
     - **Cross-AZ / Public Egress:** Chatty Kafka/Redis traffic pulling across availability zones or downloading huge base images from Docker Hub repeatedly (`imagePullPolicy: Always`).
     - **Orphaned PVCs / Disks / Snapshots:** `reclaimPolicy: Retain` leaving hundreds of unattached Premium SSDs after test namespaces deleted.
     - **Unintended GPU / Large VM SKU:** PR changed Terraform `vm_size` or left dev GPU node pool running 24/7.
- **Key Decisions & Trade-offs:**
  - Confirm **cost vs. reliability**: do NOT delete production nodes blindly; check logs/ingestion drop options (`Basic Logs` tier or log sampling) and fix bad HPA min/max carefully.
- **Mitigation:** Immediately disable accidental `DEBUG` log level via ConfigMap/env; scale down abandoned GPU/dev node pools; cap runaway HPA `maxReplicas`.
- **Recovery:** Right-size requests using 14-day p95 metrics; apply Spot pools for fault-tolerant batch workloads; migrate noisy debug logs off expensive Analytics ingestion; clean orphaned disks after owner confirmation.
- **Prevention:** Daily budget anomaly alerts (e.g., >15% DoD spike), mandatory `cost-center`/`team` labels enforced by Gatekeeper/Kyverno, OpenCost namespace chargeback dashboard, Log Analytics daily ingestion cap alerts, and `infracost` comments on Terraform PRs.

---

## Rapid Incident Command Cheat Card
```bash
# Scenario 1 (Memory leak): verify OOM & slope before bumping limits
kubectl describe pod <POD> -n <NS> | grep -A 10 "Last State"

# Scenario 3 (Pending w/ free CPU): check requests allocation vs live usage
kubectl describe nodes | grep -A 6 "Allocated resources:"

# Scenario 5 (TLS expiry): verify live public cert dates
echo | openssl s_client -servername api.example.com -connect api.example.com:443 2>/dev/null | openssl x509 -noout -dates -issuer
```

## Practical Self-Check Exercises
1. **Tabletop Drill:** Pick any 2 scenarios above and talk through **Investigation → Trade-off → Mitigation → Prevention** aloud in under 3 minutes each.
2. **Lab Pairing:** Practice Scenarios 1, 3, and 4 directly inside [`Lab 04`](../labs/04-k8s-failure-injection-and-debug-lab.md) and [`Lab 05`](../labs/05-kyverno-and-opa-policy-lab.md).

## Official References
- Kubernetes Debug Applications: https://kubernetes.io/docs/tasks/debug/debug-application/
- Kubernetes Pod Scheduling & Resource Requests: https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/
- Azure Cost Management & OpenCost: https://www.opencost.io/docs/
- cert-manager Troubleshooting: https://cert-manager.io/docs/troubleshooting/
