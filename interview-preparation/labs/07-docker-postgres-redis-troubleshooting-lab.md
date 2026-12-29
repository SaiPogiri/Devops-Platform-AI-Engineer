# Lab 07 — Local Docker, PostgreSQL & Redis Troubleshooting Lab ($0 Cost)

> **Status:** `Needs Hands-On Validation` — runs locally via Docker Compose in < 1 minute. Zero cloud account required.

## Learning Goals
1. Reproduce and diagnose **PostgreSQL connection exhaustion** (`max_connections`) using `pg_stat_activity`.
2. Inspect and diagnose **Redis memory pressure & eviction spikes** (`INFO memory`, `used_memory`, `evicted_keys`).
3. Practice safe recovery & preventive limits without losing data.

## Prerequisites
- Docker + `docker compose` (v2)

## 1. Launch Intentionally Constrained Local Stack
```bash
mkdir -p /tmp/data-lab && cd /tmp/data-lab

cat <<'EOF' > compose.yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: labpassword
      POSTGRES_DB: appdb
    command: ["postgres", "-c", "max_connections=12", "-c", "log_connections=on"]
    ports: ["5432:5432"]
  redis:
    image: redis:7-alpine
    command: ["redis-server", "--maxmemory", "16mb", "--maxmemory-policy", "allkeys-lru"]
    ports: ["6379:6379"]
EOF

docker compose up -d
sleep 5
```

## 2. Exercise A — PostgreSQL Connection Exhaustion
Open 12 idle connections in the background to saturate `max_connections=12`, then attempt a 13th connection:
```bash
for i in $(seq 1 11); do
  docker compose exec -T postgres psql -U postgres -d appdb -c "SELECT pg_sleep(45);" >/dev/null 2>&1 &
done
sleep 2

# Attempt a new client connection — watch it fail!
docker compose exec postgres psql -U postgres -d appdb -c "SELECT 1;"
```
*Expected Error:* `FATAL: sorry, too many clients already`.

### Diagnose (Using Superuser Slot if Reserved or After Freeing 1 Slot)
```bash
docker compose exec postgres psql -U postgres -d appdb -c \
  "SELECT state, count(*), max(now() - query_start) AS oldest_query FROM pg_stat_activity WHERE datname = 'appdb' GROUP BY state;"
```
*Wait ~45s or terminate stuck sessions:*
```bash
docker compose exec postgres psql -U postgres -d appdb -c \
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='appdb' AND state='active' AND query LIKE '%pg_sleep%';"
```
**Key Lesson:** Never solve this in prod by setting `max_connections=2000` — deploy **PgBouncer** transaction pooling and size each pod's pool from `(max_connections - reserved) / max_replicas`.

## 3. Exercise B — Redis Memory Pressure & Eviction Observation
Fill Redis past its `16mb` limit and inspect eviction stats:
```bash
docker compose exec redis redis-cli INFO memory | grep -E "used_memory_human|maxmemory_human|maxmemory_policy"

# Write ~25MB of keys (triggers LRU evictions!)
for i in $(seq 1 2500); do
  docker compose exec -T redis redis-cli SET "item:$i" "$(head -c 10000 /dev/zero | tr '\0' 'x')" >/dev/null
done

docker compose exec redis redis-cli INFO stats | grep -E "evicted_keys|keyspace_hits|keyspace_misses"
docker compose exec redis redis-cli DBSIZE
```
*Expected Output:* `evicted_keys` jumps well above `0`! Note that with `noeviction`, writes would instead fail with `OOM command not allowed when used memory > 'maxmemory'`.

## 4. Verification Checklist
- [ ] Reproduced `sorry, too many clients already` and terminated stuck sessions safely.
- [ ] Observed `evicted_keys > 0` under `allkeys-lru` in Redis `INFO stats`.
- [ ] Can explain the trade-off between `allkeys-lru` (caches) vs. `noeviction` (queues/sessions/distributed locks!).

## 5. Cleanup
```bash
docker compose down -v
cd ~ && rm -rf /tmp/data-lab
```

## Optional Advanced Challenge
Add a `pgbouncer` container (`edoburu/pgbouncer` or `bitnami/pgbouncer`) in front of `postgres` with `POOL_MODE=transaction` and `DEFAULT_POOL_SIZE=5`, then open 25 concurrent `psql` queries and verify **zero** `too many clients` errors occur!
