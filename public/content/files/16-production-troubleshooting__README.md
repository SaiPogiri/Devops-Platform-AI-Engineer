# 16 — Production Troubleshooting & Incident Playbooks

> **Interview Rule:** Never answer *"I would check the logs."* Always state **blast radius → signal → hypothesis → exact command/metric → mitigation → prevention**.

---

## Master Index of Scenarios

1. [Ingress / Application Gateway Returns 502 or 503](#1-ingress--application-gateway-returns-502-or-503)
2. [AKS Node Becomes `NotReady` or Shows `DiskPressure`](#2-aks-node-becomes-notready-or-shows-diskpressure)
3. [TLS / SSL Certificate Expires in Production](#3-tls--ssl-certificate-expires-in-production)
4. [Terraform State Becomes Locked or Inconsistent](#4-terraform-state-becomes-locked-or-inconsistent)
5. [Argo CD Reports `OutOfSync` or Degraded Sync](#5-argo-cd-reports-outofsync-or-degraded-sync)
6. [Jenkins Agent Disconnects Mid-Pipeline](#6-jenkins-agent-disconnects-mid-pipeline)
7. [Application Cannot Connect to Azure Cache for Redis](#7-application-cannot-connect-to-azure-cache-for-redis)
8. [Kafka Consumer Lag Spikes Rapidly](#8-kafka-consumer-lag-spikes-rapidly)
9. [Azure Region Unavailable / Failover Decision](#9-azure-region-unavailable--failover-decision)
10. [Sudden Cloud Cost Spike](#10-sudden-cloud-cost-spike)

*(For `CrashLoopBackOff`, `OOMKilled`, `ImagePullBackOff`, `Pending` pods, CoreDNS, and Workload Identity / Key Vault CSI failures, see [`../04-kubernetes-and-containers/aks-production-troubleshooting.md`](../04-kubernetes-and-containers/aks-production-troubleshooting.md).)*

---

## 1. Ingress / Application Gateway Returns 502 or 503
- **Symptoms:** External users get HTTP `502 Bad Gateway` or `503 Service Unavailable`.
- **Root causes:** Backend pods unhealthy / readiness failing, Service `selector` mismatch, NSG blocking App Gateway probe range, TLS mismatch between App Gateway and Ingress, or upstream keep-alive timeout shorter than App Gateway timeout.
- **Investigation:**
  ```bash
  kubectl get endpoints <svc-name> -n <ns>
  kubectl describe ingress <ing-name> -n <ns>
  az network application-gateway show-backend-health --name <agw-name> --resource-group <rg>
  ```
- **Mitigation:** Roll back bad deploy or fix probe path/port; verify backend HTTP 200 on health endpoint.
- **Prevention:** Automated synthetic probe checks + staging smoke tests + explicit health probe match in IaC.

## 2. AKS Node Becomes `NotReady` or Shows `DiskPressure`
- **Symptoms:** Node status flips to `NotReady`, pods evicted (`Evicted`), scheduling halts.
- **Root causes:** Container log bloat or orphaned images filling OS disk, `kubelet` crash, memory exhaustion/kernel hang, Azure underlying host fault, or NSG/firewall blocking node→API server traffic.
- **Investigation:**
  ```bash
  kubectl describe node <node-name>
  az aks nodepool show --cluster-name <aks> --resource-group <rg> --name <pool>
  ```
- **Mitigation:** `kubectl cordon <node-name>` → `kubectl drain <node-name> --ignore-daemonsets --delete-emptydir-data` → recycle/reimage node via VMSS or pool upgrade.
- **Prevention:** Ephemeral OS disks sized properly, log rotation, kubelet image GC thresholds, disk utilization alerts at 75%/85%.

## 3. TLS / SSL Certificate Expires in Production
- **Symptoms:** Browser SSL error, APIM/client handshake failures, sudden drop in traffic.
- **Investigation:**
  ```bash
  openssl s_client -connect <host>:443 -servername <host> </dev/null 2>/dev/null | openssl x509 -noout -dates -issuer
  ```
- **Mitigation:** Renew cert immediately in Key Vault / cert-manager, force refresh on App Gateway / APIM / Ingress secret, verify full intermediate chain.
- **Prevention:** Automated certificate lifecycle (cert-manager / Key Vault auto-renewal) + expiry alerts at **30d, 14d, 7d, 48h**.

## 4. Terraform State Becomes Locked or Inconsistent
- **Symptoms:** `Error acquiring the state lock` or `terraform plan` wants to recreate healthy production resources.
- **Investigation:**
  1. Confirm **no CI pipeline or engineer** is actively running `apply` right now.
  2. Run `terraform plan -refresh-only` to inspect real cloud state vs state file before modifying anything.
- **Mitigation:** Only after verifying zero active runs, unlock with `terraform force-unlock <LOCK_ID>`. For drifted/deleted state entries, use `terraform import` or `moved {}` blocks — **never** hand-edit production JSON state directly without backup versioning enabled.
- **Prevention:** Remote Azure Blob backend with versioning + soft delete, CI-only applies, PR plan reviews, `prevent_destroy` lifecycle on stateful resources.

## 5. Argo CD Reports `OutOfSync` or Degraded Sync
- **Symptoms:** App stuck `OutOfSync`, `Progressing`, or `Degraded`.
- **Root causes:** Live hotfix mutated cluster directly (drift), immutable field changed (e.g., `selector` or PVC size), CRD version mismatch, invalid Helm values, or sync wave dependency stalled.
- **Investigation:**
  ```bash
  argocd app get <app-name>
  argocd app diff <app-name>
  kubectl get events -n <target-ns> --sort-by=.lastTimestamp | tail -n 30
  ```
- **Mitigation:** Inspect diff carefully! Never blindly click hard sync before confirming whether live drift is an emergency hotfix that must be backported to Git.
- **Prevention:** Restrict manual `kubectl edit` RBAC in prod, ignore dynamic fields (`ignoreDifferences` for HPA replica counts), use pre-sync hooks for migrations.

## 6. Jenkins Agent Disconnects Mid-Pipeline
- **Symptoms:** Build hangs or aborts with `ChannelClosedException` / `Agent was removed`.
- **Root causes:** OOM on agent JVM/container, disk full in workspace, spot VM eviction, network timeout to controller, or stale container image build cache.
- **Investigation:** Check agent system log/VM metrics, workspace disk (`df -h`), JVM heap/GC logs, and JNLP/SSH connection errors on controller.
- **Mitigation:** Clean workspaces (`cleanWs()`), reschedule build on fresh ephemeral agent, isolate heavy builds onto dedicated memory-sized agents.
- **Prevention:** Ephemeral AKS/container agents over long-lived mutable VMs + disk cleanup post-build.

## 7. Application Cannot Connect to Azure Cache for Redis
- **Symptoms:** Timeouts, `ConnectionRefused`, `NOAUTH`, TLS handshake failures.
- **Root causes:** Wrong TLS port (`6380` vs non-TLS `6379`), stale rotated access key not refreshed from Key Vault, Private Endpoint DNS mismatch, NSG blocking egress, or Redis server CPU/memory hitting 100% (`maxmemory` eviction / hot key / `KEYS *` command blocking single-threaded loop).
- **Investigation:** Check Azure Cache metrics (Server Load, Used Memory, Connected Clients, Cache Misses), Private DNS resolution, and client connection pool exhaustion.
- **Prevention:** Avoid `KEYS *` in prod (use `SCAN`), enforce TTLs, connection pooling, secret rotation runbooks, graceful cache-miss fallback.

## 8. Kafka Consumer Lag Spikes Rapidly
- **Symptoms:** Backlog grows on topic partitions, downstream processing delays.
- **Root causes:** Slow downstream DB/API causing consumer poll timeout/rebalance storm, poison-pill message causing infinite retry, insufficient consumer count relative to partition count (consumers > partitions = idle consumers!), or producer burst.
- **Investigation:** Inspect lag per partition, consumer group rebalance events, processing latency, broker disk/network saturation, and KRaft controller health.
- **Mitigation:** Scale consumers up to partition count, isolate poison messages to Dead Letter Topic (DLT), raise throughput limits on downstream bottlenecks.
- **Prevention:** Alert on lag *rate of change* (not just raw number), idempotent consumers, DLT design, partition sizing planned upfront.

## 9. Azure Region Unavailable / Failover Decision
- **Symptoms:** Multi-service Azure Service Health outage in primary region.
- **Investigation:** Verify Azure Service Health / status page first (confirm regional vs self-inflicted outage!).
- **Decision Flow:** Evaluate RTO/RPO SLA → confirm secondary region AKS, DB/Redis, Key Vault, and data replication health → shift **Azure Traffic Manager** endpoint priority / disable degraded primary → verify synthetic checks → notify stakeholders with timestamped comms.
- **Prevention:** Periodic **game-day failover drills**; undocumented DR plans fail during real incidents.

## 10. Sudden Cloud Cost Spike
- **Symptoms:** Azure Cost Management anomaly alert / unexpected invoice trend.
- **Investigation:** Slice by **Subscription → Resource Group → Service → Meter** (last 7d vs prior 30d). Top culprits: forgotten GPU node pool running 24/7, unattached Managed Disks/Snapshots, excessive Log Analytics ingestion (noisy DEBUG logs!), runaway autoscaler, or NAT Gateway/egress data transfer.
- **Prevention:** Azure Budgets + anomaly alerts, Log Analytics daily caps & table tiering, idle GPU auto-shutdown/scale-to-zero, strict resource tagging (`env`, `owner`, `cost-center`).

---

## Official References
- Kubernetes Debug Guide: https://kubernetes.io/docs/tasks/debug/
- Azure AKS Troubleshooting: https://learn.microsoft.com/en-us/troubleshoot/azure/azure-kubernetes/
- Terraform State Locking & Recovery: https://developer.hashicorp.com/terraform/language/state/locking
- Argo CD Troubleshooting: https://argo-cd.readthedocs.io/en/stable/operator-manual/troubleshooting/
