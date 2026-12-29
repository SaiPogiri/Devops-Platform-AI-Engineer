# Production Troubleshooting University — Databases, Redis, Kafka, IAM & Observability

> **Level 4–5 · Module 22.5** · Covers data-tier saturation, messaging lag, token/identity outages, and observability blindness using the **11-part Production Failure Framework**.

---

## Failure 1: PostgreSQL / SQL Connection Pool Exhaustion & Deadlocks

### 1. Symptoms & Business Impact
- APIs throw `FATAL: sorry, too many clients already`, `HikariPool-1 - Connection is not available, request timed out`, or lock wait timeouts.
- **Business Impact:** Total checkout/claims API freeze even though DB CPU looks low!

### 2. Possible Root Causes
- Microservice pods autoscaled from 5 → 50 replicas, each holding a pool of 20 connections (`50 × 20 = 1,000 > max_connections`).
- Slow unindexed query or orphaned `idle in transaction` session holding row locks.
- Missing external pooler (**PgBouncer** / Azure Flexible Server built-in pooler).

### 3. Commands & Tools to Investigate
```sql
-- PostgreSQL active vs idle-in-transaction connections
SELECT state, application_name, count(*)
FROM pg_stat_activity
GROUP BY state, application_name
ORDER BY count(*) DESC;

-- Long-running queries & blockers (>5 seconds)
SELECT pid, now() - query_start AS duration, state, wait_event_type, query
FROM pg_stat_activity
WHERE state != 'idle' AND now() - query_start > interval '5 seconds'
ORDER BY duration DESC;
```

### 4. How to Interpret Output
- Hundreds of `idle in transaction` → app opened a transaction and called a slow external HTTP API before committing!
- `count(*)` nearing `max_connections` with low DB CPU → **horizontal replica × pool-size math mismatch**.

### 5. Step-by-Step Diagnosis
1. Check connection counts by `application_name` / `state`.
2. Kill/cancel only confirmed rogue blocking query (`pg_cancel_backend(pid)` first before `pg_terminate_backend(pid)`).
3. Calculate `max_replicas × per_pod_pool_size` vs. DB `max_connections`.

### 6. Immediate Mitigation
- Cancel runaway blocking query; temporarily cap HPA `maxReplicas` or lower per-pod pool size to match DB budget.

### 7. Permanent Resolution
- Deploy **PgBouncer** (transaction pooling mode).
- Enforce `statement_timeout`, `idle_in_transaction_session_timeout`, and connection pool sizing formulas in Helm values.

### 8. Preventive Controls & Alerts
- Alert when active+idle connections exceed **75% of `max_connections`** and `idle in transaction > 60s`.

### 9. Realistic Production Incident Scenario
During a marketing push, HPA scales a FastAPI service from 8 → 40 pods. Each pod opens 15 SQLAlchemy connections (`600 > 500 max_connections`). DB CPU is only 22%, yet every API crashes! Enabling PgBouncer + capping per-pod pool to 5 stabilizes throughput immediately.

### 10. RCA & Interview Questions
- **Q1:** Why can a database refuse all logins while sitting at 20% CPU?
- **Q2:** Why is `idle in transaction` dangerous under concurrent microservice load?

---

## Failure 2: Redis Eviction Storms, Hot Keys & TLS Disconnects

### 1. Symptoms & Business Impact
- Cache hit ratio collapses; backend database suddenly spikes 10× QPS.
- Apps log `OOM command not allowed when used memory > 'maxmemory'` or `SSL handshake failed` after port switch (`6379` → `6380`).

### 2. Commands & Tools to Investigate
```bash
redis-cli --tls -h <REDIS_HOST> -p 6380 INFO memory
redis-cli --tls -h <REDIS_HOST> -p 6380 INFO stats | grep -E 'evicted_keys|keyspace_hits|keyspace_misses'
redis-cli --tls -h <REDIS_HOST> -p 6380 --bigkeys
redis-cli --tls -h <REDIS_HOST> -p 6380 SLOWLOG GET 10
```

### 3. How to Interpret Output
- `evicted_keys` climbing rapidly → memory undersized or missing key TTLs (`noeviction` vs `allkeys-lru`).
- `SLOWLOG` showing `KEYS *` or massive `HGETALL` → single-threaded Redis event loop blocked!

### 4. Immediate Mitigation & Permanent Resolution
- **Immediate:** Never run `KEYS *` in production (use `SCAN`!). Flush only non-critical expired prefixes or scale tier up.
- **Permanent:** Mandatory TTLs on every cached key, `allkeys-lru` for pure caches (never for session locks without caution!), TLS `6380` with Managed Identity where supported.

### 5. Preventive Controls & Alerts
Alert on `used_memory / maxmemory > 80%`, `evicted_keys > 0`, and cache hit ratio `< 70%`.

### 6. Realistic Production Incident Scenario & Interview Qs
- A single un-expiring debug key format fills Redis over 3 weeks; once full, `noeviction` returns errors on every login write!
- **Q1:** Why does a single `KEYS *` command freeze all other clients on Redis?

---

## Failure 3: Kafka (KRaft) Consumer Lag Growth & Rebalance Storms

### 1. Symptoms & Business Impact
- Orders/events delay from seconds to hours; consumer group metrics show continuous lag climb and `Rebalancing...` log loops.

### 2. Possible Root Causes
- Slow downstream write inside consumer poll loop exceeds `max.poll.interval.ms` → broker kicks consumer out → **rebalance storm**.
- **Hot partition key** routing 80% of events to 1 partition while other consumers sit idle.
- Fewer partitions than consumer replicas (`12 consumers` reading `6 partitions` → 6 consumers idle!).

### 3. Commands & Tools to Investigate
```bash
kafka-consumer-groups.sh --bootstrap-server <BROKER>:9092 --describe --group <GROUP>
kafka-topics.sh --bootstrap-server <BROKER>:9092 --describe --under-replicated-partitions
```

### 4. How to Interpret Output
- One partition shows `LAG=950000` while others show `LAG=12` → **hot partition key**!
- `CURRENT-OFFSET` stops moving across **all** partitions while logs show `Revoking previously assigned partitions` → rebalance storm.

### 5. Immediate Mitigation & Permanent Resolution
- **Immediate:** Lower `max.poll.records`, raise `max.poll.interval.ms` safely, and fix slow downstream DB/API first before scaling consumers.
- **Permanent:** Use `CooperativeStickyAssignor` (incremental rebalancing), salt skewed keys, and send poison-pill messages to a **Dead Letter Queue (DLQ)**.

### 6. Preventive Controls & Alerts
Alert on **consumer lag rate rising > 10m**, `under_replicated_partitions > 0`, and rebalance count spikes.

### 7. RCA & Interview Questions
- **Q1:** Why does adding more consumer pods NOT reduce lag if you only have 4 partitions?
- **Q2:** Explain the difference between a rebalance storm and a poison-pill message.

---

## Failure 4: IAM / OAuth2 / JWT / Workload Identity Failures

### 1. Symptoms & Business Impact
- All API calls return `401 Unauthorized` or `403 Forbidden`; Key Vault CSI pod mounts fail with `AADSTS700016` / `Unauthorized`.

### 2. Commands & Tools to Investigate
```bash
# Inspect JWT header/payload locally (never paste production tokens into random websites!)
echo "<JWT_PAYLOAD_B64>" | tr '_-' '/+' | base64 -d 2>/dev/null | jq '.iss, .aud, .exp, .roles, .scp'

# Check AKS Workload Identity annotations & Federated Credential
kubectl get sa <SA_NAME> -n <NS> -o yaml
az identity federated-credential list --identity-name <UAMI> --resource-group <RG> -o table
```

### 3. How to Interpret Output
- `iss` mismatch (trailing slash `/` or tenant ID mismatch!) → APIM/API rejects token as `401`.
- `aud` mismatch → token minted for Graph API instead of your backend API (`401`).
- Valid token, missing `roles`/`scp` → **`403 Forbidden`**.
- `exp < now` → expired token or NTP **clock skew** > 5 minutes on node!

### 4. Permanent Resolution & Alerts
Standardize token claim checks in CI contract tests, run NTP sync monitoring, and rotate RHBK 26 signing keys cleanly with overlapping JWKS windows. Alert on spikes in `401`/`403` responses at APIM gateway.

### 5. Realistic Production Incident Scenario & Interview Qs
After upgrading Keycloak v14 → RHBK 26, every Spring Boot API returns `401` because the issuer URL prefix changed (`/auth/realms/...` → `/realms/...`). Checking `iss` locally resolves the outage in minutes.
- **Q1:** Why must you never paste a real production JWT into public web decoders?

---

## Failure 5: Monitoring, Observability & Distributed Systems Blindness

### 1. Symptoms & Business Impact
- Grafana shows blank panels, Prometheus OOMs continuously, or OTel Collector drops spans during peak traffic.

### 2. Possible Root Causes
- **High-cardinality labels** (putting `user_id`, `request_id`, or raw URL paths with UUIDs in Prometheus labels!) blowing up TSDB memory.
- OTel Collector missing `memory_limiter` processor or batch queue backpressure.
- Broken W3C `traceparent` header propagation across async Kafka/HTTP hops.

### 3. Commands & Tools to Investigate
```bash
# Prometheus top cardinality metrics
curl -sG 'http://<PROM>:9090/api/v1/status/tsdb' | jq '.data.seriesCountByMetricName[:10]'
# OTel Collector self-metrics
curl -s http://<OTEL>:8888/metrics | grep -E 'otelcol_processor_dropped|otelcol_exporter_send_failed'
```

### 4. Immediate Mitigation & Permanent Resolution
Drop high-cardinality labels via `metric_relabel_configs` / normalize route templates (`/orders/{id}` not `/orders/98123`), add OTel `memory_limiter` + `batch` processors, and alert when `up == 0` or `otelcol_exporter_send_failed > 0`.

### 5. Interview Question
- **Q1:** Why does adding `user_id` as a Prometheus label crash Prometheus clusters?

---

## Official References
- PostgreSQL `pg_stat_activity`: https://www.postgresql.org/docs/current/monitoring-stats.html
- Redis Memory & Eviction Policies: https://redis.io/docs/latest/develop/use/eviction/
- Apache Kafka Operations (KRaft): https://kafka.apache.org/documentation/
- OpenTelemetry Collector Scaling & Troubleshooting: https://opentelemetry.io/docs/collector/troubleshooting/

---

## Practical Self-Check Exercises
1. **Exercise 1 (DB & Redis Lab):** Run [`Lab 07 — Local Docker PostgreSQL & Redis Troubleshooting Lab`](../labs/07-docker-postgres-redis-troubleshooting-lab.md) to reproduce `too many clients already` and Redis `evicted_keys > 0`.
2. **Exercise 2 (Kafka Lag):** Calculate the maximum effective consumer replicas for an 8-partition topic, and explain why scaling to 16 pods wastes 8 replicas.
3. **Exercise 3 (IAM/JWT):** Decode a non-production sample JWT payload locally and verify `iss`, `aud`, `exp`, and `roles`/`scp` claims.
