# Production Engineering Scenarios: IaC, Security, Data & GitOps (Scenarios 7–12)

> Companion to Part 1 — covers **Investigation → Decisions & Trade-offs → Immediate Mitigation → Permanent Recovery → Prevention** for Terraform, supply chain compromise, distributed latency, databases, Argo CD, and Kafka.

---

## Scenario 7: Terraform Plans to Accidentally Destroy/Replace Production Resources

- **Situation:** During a routine PR adding a diagnostic setting to a production Azure/AWS module, `terraform plan` shows: `Plan: 2 to add, 1 to change, 1 to destroy` — specifically **`azurerm_kubernetes_cluster.prod` must be replaced** (forces replacement)!
- **Investigation:**
  1. **STOP immediately — never run `terraform apply`!**
  2. Read the exact `forces replacement` annotation in `terraform plan` output. Classic causes:
     - Renamed resource block or `for_each` key without a `moved {}` block.
     - Immutable field changed (AKS `dns_prefix`, subnet CIDR, VM availability zones, KMS key, encryption toggle, provider major upgrade changing default casing/values).
     - Environment variable / wrong `.tfvars` pointing `prod` backend at `dev` config.
- **Key Decisions & Trade-offs:**
  - *If resource was renamed/refactored in code:* Use **`moved {}` block** (Terraform 1.1+) or `terraform state mv` so Terraform updates state without touching cloud API.
  - *If cloud drift caused unintended diff:* Inspect Activity Log / CloudTrail to see who changed it out-of-band; decide whether to reconcile code to live (`lifecycle { ignore_changes = [...] }` temporarily if justified) or schedule a blue/green migration.
- **Mitigation:** Block PR merge; require Senior Platform Lead approval. Enable `lifecycle { prevent_destroy = true }` on critical stateful resources (clusters, production DBs, KMS/Key Vaults, storage accounts) if missing.
- **Recovery:** Add `moved {}` block or revert the offending immutable attribute change; re-run `terraform plan` and confirm **`0 to destroy`**.
- **Prevention:** Separate **state files** per environment + blast-radius layer (networking, AKS, data, apps); enforce automated `conftest`/OPA policy rejecting `delete`/`replace` actions on production stateful resource types unless explicitly annotated with change ticket; prohibit local `terraform apply` against prod.

---

## Scenario 8: Compromised Container Image Detected in CI/CD Pipeline

- **Situation:** Nightly Trivy/EDR alert flags that an image built 3 hours ago (`billing-api:v1.8.4`) contains a cryptominer binary / unexpected outbound DNS beacons or a malicious compromised upstream npm/PyPI transitive dependency (`CRITICAL`, actively exploited). It is **already running in Staging** and queued for Prod promotion.
- **Investigation:**
  1. **Freeze promotion immediately** — block registry tag/repo & halt Argo CD sync for `billing-api`.
  2. Check **exact image digest (`@sha256:...`)** everywhere it ran (Dev, Staging, Prod nodes, CI runners) via `kubectl get pods -A -o jsonpath='{range .items[*]}{.metadata.namespace}/{.metadata.name}: {.status.containerStatuses[*].imageID}{"\n"}{end}'`.
  3. Pull **SBOM (CycloneDX/SPDX)** attached to that digest to pinpoint the exact malicious package + Git commit + CI run ID.
  4. Inspect egress logs / CloudTrail / Entra ID Audit Logs for anomalous outbound IPs or credential exfiltration using that pod's Workload Identity / ServiceAccount.
- **Key Decisions & Trade-offs:**
  - *Do NOT just patch and redeploy over compromised Staging pods* before preserving forensic evidence (logs, memory/process list, image digest)!
- **Mitigation:** Quarantine infected Staging pods (apply deny-all `NetworkPolicy` to preserve state for SecOps without letting it talk outward); **rotate every secret/token/DB credential** that the compromised pod or CI build job could access.
- **Recovery:** Remove compromised package / pin clean verified version; rebuild from **clean ephemeral runner**; scan (`trivy image --exit-code 1`), regenerate SBOM, re-sign with Cosign; verify Kyverno `verifyImages` rejects the quarantined digest; delete quarantined image from registry after forensics finish.
- **Prevention:** Pin dependencies via lockfiles (`npm ci`, hash-pinned `requirements.txt`); block untrusted registries; run CI on short-lived hardened runners with egress allowlists; enforce Cosign keyless signature verification at admission; enable runtime threat detection (Falco / Microsoft Defender for Containers).

---

## Scenario 9: Intermittent Cross-Service Latency Spikes (p99 Jumps 80ms → 4.5s)

- **Situation:** Checkout API p50 latency stays steady at `45ms`, yet every 8–12 minutes **p99 explodes to `4.5s`** for 30 seconds before returning to normal. Zero pod restarts, zero HTTP 500s.
- **Investigation:**
  1. Pull **distributed traces (OpenTelemetry / App Insights / Jaeger)** filtered to `duration > 2s`. Look for the exact child span that grew!
  2. Distinguish **service time** vs. **wait/queue time** across the top 5 hidden culprits:
     - **CPU CFS throttling:** Check `container_cpu_cfs_throttled_periods_total / container_cpu_cfs_periods_total` (> 25% correlates directly with periodic p99 spikes!).
     - **GC Stop-the-World pauses:** JVM/.NET full GC matching exact 10-minute period.
     - **CoreDNS / conntrack table drops:** `5.0s` exact latency spikes = classic Linux UDP DNS timeout retry (`ndots:5` magnifying queries!).
     - **DB/Redis connection pool queuing** or checkpoint/vacuum I/O stall.
     - **Noisy neighbor / cross-AZ hop** or cold HTTP keep-alive pool timing out right at LB idle timeout.
- **Key Decisions & Trade-offs:**
  - *Don't guess or scale replicas blindly* — if the bottleneck is CoreDNS, DB pool exhaustion, or GC pauses, adding more pods can **make it worse**!
- **Mitigation:** Fix the exact span contributor (e.g., remove overly tight `limits.cpu` on latency-critical pods, add `ndots:2` in `dnsConfig`, tune GC/heap ratio, or increase CoreDNS replicas).
- **Recovery:** Re-run synthetic load test; verify p99 stays under SLO (e.g., `< 250ms`) across peak bursts with zero CFS throttling and steady DNS lookup duration `< 5ms`.
- **Prevention:** Track **RED metrics** (Rate, Errors, Duration **histograms — never averages!**) and **USE metrics** (Utilization, Saturation, Errors) on nodes/pools; alert on multi-window burn rate rather than single p99 blips.

---

## Scenario 10: Database Connection Pool Exhaustion

- **Situation:** Traffic grows 2x during a campaign. Suddenly *multiple* microservices start logging `FATAL: remaining connection slots are reserved for non-replication superuser connections` / `HikariPool-1 - Connection is not available, request timed out after 30000ms`. DB CPU is only 30%!
- **Investigation:**
  1. Query active connections by app/state (`pg_stat_activity` in PostgreSQL: count `active` vs. `idle` vs. `idle in transaction`).
  2. Calculate total possible client connections: `max_replicas × pods × pool_max_size` (e.g., 40 pods × 20 pool = **800 connections** hitting a DB capped at `max_connections = 300`!).
  3. Look for **long-running `idle in transaction`** sessions (application opened a DB transaction, then called a slow external HTTP API before committing!).
- **Key Decisions & Trade-offs:**
  - *Anti-pattern:* Cranking PostgreSQL `max_connections` from 300 → 2000 causes massive RAM/context-switch overhead and worse tail latency.
  - *Right pattern:* Deploy a **connection pooler (PgBouncer transaction pooling / RDS Proxy)** + shrink per-pod pool sizes!
- **Mitigation:** Terminate stuck `idle in transaction` sessions safely after checking owners (`pg_terminate_backend`), temporarily cap HPA `maxReplicas` or reduce `MAXIMUM_POOL_SIZE` per pod to stay below DB hard limit, and fail fast with shorter connection timeout (e.g., `3–5s` instead of `30s` retry storms).
- **Recovery:** Put **PgBouncer** in front of DB (multiplexes thousands of app connections onto 50–100 warm DB backends); fix code to never hold DB transactions across external HTTP calls; enforce statement timeout (`statement_timeout`).
- **Prevention:** Load-test with `maxReplicas` **before** campaigns; set `pool_max_size` mathematically from DB connection budget; alert at `75%` of `max_connections` and on `idle in transaction > 60s`.

---

## Scenario 11: Argo CD Application Permanently Stuck `OutOfSync`

- **Situation:** An engineer updates a Deployment image tag in Git. Argo CD syncs, pods appear healthy, yet the app immediately reverts to **`OutOfSync`** (and if `selfHeal: true` is enabled, Argo CD hammers the Kubernetes API server every few seconds trying to re-apply!).
- **Investigation:**
  1. Open Argo CD UI / run `argocd app diff <app-name>` to read the **exact field-level diff** between Git desired state and live cluster state.
  2. Top 4 root causes:
     - **Mutating Admission Webhook / Operator conflict:** Kyverno, Istio sidecar injector, Linkerd, or Azure Workload Identity mutates labels/volumes/containers on live Pods/Deployments that don't exist in Git.
     - **HPA fighting Git `spec.replicas`:** Git hardcodes `replicas: 3`, while HPA scaled live Deployment to `7`!
     - **Defaulted / deprecated API fields:** Helm/Kustomize omits a field (`terminationMessagePolicy: File` or `imagePullPolicy`) or uses wrong `apiVersion` that Kubernetes normalizes slightly differently.
     - **Finalizer / CRD hook stuck:** PreSync/PostSync hook Job failed and blocks completion (`Syncing` forever).
- **Key Decisions & Trade-offs:**
  - *Best fix:* Remove the conflict source (omit `spec.replicas` in Git when HPA manages scaling; move mutations into Helm templates or configure targeted `ignoreDifferences` in Argo CD `Application`).
  - *Avoid:* Disabling Argo CD auto-sync cluster-wide or blanket-ignoring entire `spec.template`.
- **Mitigation:** Temporarily disable `selfHeal` on just that app if API server throttling is occurring, then inspect exact `argocd app diff`.
- **Recovery:** Configure precise JSONPath `ignoreDifferences` (e.g., `/spec/replicas` for HPA-managed Deployments, or specific webhook-injected annotations) + `RespectIgnoreDifferences=true` in `syncOptions`. Delete any wedged hook Job only after confirming it isn't halfway through a DB migration!
- **Prevention:** Standardize Helm charts to omit `replicas` when `autoscaling.enabled: true`; test Argo CD dry-run diffs in PR CI (`argocd app diff --local`); monitor `argocd_app_sync_status` and alert when any prod app stays `OutOfSync > 15m`.

---

## Scenario 12: Kafka Consumer Lag Climbing Continuously

- **Situation:** Alerts fire: Kafka topic `claims-events` consumer lag jumped from `120` messages to `480,000` messages and keeps climbing `+15k/min`. Downstream billing dashboard is now 35 minutes stale.
- **Investigation:**
  1. Check consumer group health & partition assignment:
     `kafka-consumer-groups.sh --bootstrap-server <broker>:9093 --describe --group billing-processor`
     Look at `CURRENT-OFFSET`, `LOG-END-OFFSET`, `LAG`, and **`CONSUMER-ID`**.
  2. Diagnose the 4 classic patterns:
     - **Stuck consumer rebalance loop:** Consumer takes longer than `max.poll.interval.ms` (default 5 min) to process a batch → broker kicks it out → group stops & rebalances endlessly (**zero progress!**).
     - **One hot partition:** Partition `3` has 450k lag, others have 0 → skewed partition key (e.g., `tenant_id` for one giant customer!).
     - **Insufficient parallelism:** Topic has `6` partitions, team scaled consumers to `12` pods → **6 pods sit completely idle**!
     - **Downstream bottleneck:** Consumer makes synchronous DB/API calls that slowed from 10ms → 800ms.
- **Key Decisions & Trade-offs:**
  - *If skewed/under-partitioned:* Note that **increasing partitions breaks ordering guarantees** for existing keys — plan carefully or add DLQ + async batching.
  - *Never* reset offsets to `latest` in prod unless business explicitly authorizes **permanent data loss** (e.g., ephemeral analytics logs)!
- **Mitigation:** If rebalance loop → lower `max.poll.records` (smaller batch per poll) or raise `max.poll.interval.ms`, restore steady downstream DB speed. If consumers < partitions → scale replicas **up to exact partition count**.
- **Recovery:** Clear backlog cleanly (confirm **idempotency** on consumer writes so replayed messages don't double-bill!), rebalance hot key design, add Dead Letter Topic (DLT) for poison-pill messages that block a partition forever.
- **Prevention:** Alert on **time-to-drain** (`lag / consume_rate`) rather than static message count alone; keep `partitions >= peak_consumers`; configure **CooperativeStickyAssignor** for minimal stop-the-world rebalances; add automated lag-based autoscaling (KEDA Kafka scaler).

---

## Rapid Incident Command Cheat Card & Troubleshooting Traps
```bash
# Scenario 7 (Terraform replace protection): inspect JSON plan before apply
terraform plan -out=tfplan.binary && terraform show -json tfplan.binary > tfplan.json

# Scenario 11 (Argo CD OutOfSync): diff desired Git vs live cluster
argocd app diff <APP_NAME>

# Scenario 12 (Kafka consumer lag): inspect lag per partition
kafka-consumer-groups.sh --bootstrap-server <BROKER>:9093 --describe --group <GROUP>
```
**Top Pitfall:** Never skip root-cause analysis by running `terraform apply`, resetting Kafka offsets to `latest` (permanent data loss), or disabling Argo CD auto-sync cluster-wide without documenting a scoped change ticket.

## Practical Self-Check Exercises
1. **Tabletop Drill:** Pick Scenarios 7, 10, and 12 and write a 1-page blameless postmortem identifying *contributing factors* (not human blame) and 3 preventive action items.
2. **Lab Pairing:** Reproduce Scenario 10 locally inside [`Lab 07`](../labs/07-docker-postgres-redis-troubleshooting-lab.md) and Scenario 7's policy block inside [`Lab 06`](../labs/06-local-terraform-opa-policy-lab.md).

## Official References
- Terraform `moved` Blocks & Refactoring: https://developer.hashicorp.com/terraform/language/moved
- Argo CD Diffing & `ignoreDifferences`: https://argo-cd.readthedocs.io/en/stable/user-guide/diffing/
- PostgreSQL `pg_stat_activity` Reference: https://www.postgresql.org/docs/current/monitoring-stats.html
- Apache Kafka Consumer Group Operations: https://kafka.apache.org/documentation/#consumerconfigs
