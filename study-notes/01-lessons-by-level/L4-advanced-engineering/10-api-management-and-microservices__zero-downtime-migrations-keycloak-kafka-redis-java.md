# Zero-Downtime Enterprise Migrations: Keycloak, Kafka KRaft, Redis, Java 21 & Windows → AKS

> **Level 5 — Senior & Lead · Prerequisites:** Kubernetes/AKS, IAM (OIDC), Networking, CI/CD · **Estimated Time:** 45 minutes
>
> **Resume Alignment:** Directly supports interview deep dives on your Wipro modernization work — **Keycloak v14 → RHBK 26**, **Kafka ZooKeeper → KRaft**, **on-prem Redis → Azure Cache for Redis**, **Java 8 → Java 21 / Tomcat 10**, and **Windows Services → Linux AKS containers**. Always keep exact cutover figures and dates honest (`verify from your real project notes before citing`).

## Learning Objectives
1. Design **zero-downtime / minimal-downtime cutovers** using **expand-and-contract**, **dual-run**, **shadow traffic**, and **reversible rollback gates**.
2. Explain the architecture differences and migration steps for **Keycloak v14 (WildFly) → RHBK 26 (Quarkus)**, **Kafka ZooKeeper → KRaft**, and **on-prem Redis → Azure Cache for Redis**.
3. Handle breaking changes during **Java 8 → Java 21 / Tomcat 10** (`javax.*` → `jakarta.*`) and **Windows Service → Linux container** migrations.
4. Answer senior interviewer follow-ups on **state drift, session loss, rollback safety, and compliance verification** under HIPAA constraints.

## 1. Universal Zero-Downtime Migration Pattern
Every stateful migration follows the same 5-phase safety skeleton:

```mermaid
flowchart LR
    P1[1. Inventory &<br/>Baseline Metrics] --> P2[2. Parallel Target<br/>Infra via IaC]
    P2 --> P3[3. Sync / Dual-Run<br/>& Parity Checks]
    P3 --> P4[4. Canary / DNS Cutover<br/>Low TTL + Smoke Tests]
    P4 --> P5[5. Bake Window,<br/>Rollback Gate & Decommission]
```

**Interview Rule of Thumb:** Never say *"we flipped the switch over the weekend and prayed."* Always state: **pre-cutover rehearsal in UAT**, **abort criteria** (error rate / latency / lag thresholds), **exact rollback trigger**, and **post-cutover bake period** before destroying the legacy cluster.

---

## 2. Migration 1: Keycloak v14 (WildFly) → Red Hat Build of Keycloak (RHBK 26, Quarkus)

### Why This Was Hard
- **Runtime rewrite:** Legacy Keycloak v14 ran on **WildFly** (`.cli` / `standalone-ha.xml`, heavy boot time, old Java EE stack). Modern Keycloak / **RHBK 26** runs on **Quarkus** (fast startup, build-time optimization, `kc.sh build`, modern operator/CRDs, strict hostname v2 & proxy settings).
- **Database schema jumps:** Skipping 10+ major versions means **sequential Liquibase migrations** or **clean realm export/import** + staged DB validation.
- **SPI & theme breaks:** Custom Java authenticators/mappers using legacy `javax.*` packages must be rebuilt against **Jakarta EE** / updated Quarkus SPI interfaces.

### Practical Cutover Steps
1. **Audit realms, clients, mappers, custom SPIs, and themes** on v14.
2. **Stand up RHBK 26 in parallel** backed by a fresh PostgreSQL DB (or cloned snapshot for rehearsal). Enable `KC_HOSTNAME`, `KC_PROXY_HEADERS=xforwarded`, health endpoints (`/health/ready`), and metrics.
3. **Rehearse schema/realm import in Dev → QA → UAT**, verifying:
   - Exact **`issuer` (`iss`) URL** remains identical (or coordinate APIM/API multi-issuer grace window!).
   - Token claims (`roles`, `groups`, `sub`, custom mappers) match byte-for-byte with decoded v14 JWTs.
   - Signing keys (`JWKS`) — either **import active RSA keys** so in-flight tokens keep validating or drain sessions during cutover.
4. **Cutover & Rollback Gate:** Lower Ingress/DNS TTL ahead of window, switch traffic to RHBK 26, run synthetic OIDC login/token/refresh probes. Keep v14 warm in read-only/standby during the bake window.

```bash
# Example: Validate OIDC discovery & JWKS reachability on the target RHBK 26 instance
curl -sf https://sso-next.example.com/realms/<REALM>/.well-known/openid-configuration | jq '{issuer, jwks_uri, token_endpoint}'
curl -sf https://sso-next.example.com/realms/<REALM>/protocol/openid-connect/certs | jq '.keys[].kid'

# Inspect token issuer/claims parity after login (never paste prod tokens online!)
echo "$ACCESS_TOKEN" | cut -d. -f2 | tr '_-' '/+' | base64 -d 2>/dev/null | jq '{iss, aud, sub, roles, realm_access}'
```

---

## 3. Migration 2: Apache Kafka ZooKeeper → KRaft (Metadata Quorum)

### What Changed Architecturally
- **Legacy ZooKeeper mode:** External ZooKeeper ensemble stored broker metadata, controller election, and topic configs — two distributed systems to patch, monitor, secure, and debug.
- **KRaft mode:** Kafka itself runs a Raft-based **`controller` quorum** (`__cluster_metadata` topic). Faster failover, higher partition ceiling, single security/TLS/upgrade model.

### Safe Bridge-Mode Migration Workflow
1. **Upgrade brokers first** to a KRaft-migration-compatible Kafka release and confirm `inter.broker.protocol.version`.
2. **Deploy dedicated KRaft controllers** (odd count: `3` or `5` for Raft quorum — never put quorum on 2 nodes!). Configure `zookeeper.metadata.migration.enable=true` on controllers.
3. **Copy metadata ZooKeeper → KRaft** (verify controller enters dual-write/migration state cleanly).
4. **Rolling restart brokers one at a time** with migration enabled (wait for **under-replicated partitions = 0** before moving to the next broker!).
5. **Finalize migration** by removing `zookeeper.metadata.migration.enable` and restarting controllers/brokers sequentially, then monitor before decommissioning ZooKeeper.

```bash
# Pre-flight and between-broker safety checks (must stay 0 before rolling next broker!)
kafka-topics.sh --bootstrap-server <BROKER>:9092 --describe --under-replicated-partitions
kafka-metadata-quorum.sh --bootstrap-server <BROKER>:9092 describe --status
kafka-consumer-groups.sh --bootstrap-server <BROKER>:9092 --all-groups --describe | awk 'NR>1 && $6>1000'
```

> **Trap to Call Out in Interviews:** Rolling the next broker while `UnderReplicatedPartitions > 0` risks **leaderless/offline partitions** and message loss. Also remember **consumer group lag** stays bounded only when topic partition count ≥ consumer replica count!

---

## 4. Migration 3: On-Prem Redis → Azure Cache for Redis (Zero-Downtime Cutover)

### Core Constraints
- Managed Azure Cache for Redis enforces **TLS (`6380`)**, restricts dangerous admin commands (`FLUSHALL`, `CONFIG`, `SLAVEOF` depending on tier), and requires **Private Endpoint** DNS in HIPAA environments.
- Decide early whether Redis stores **ephemeral cache** (safe to warm & repopulate) vs. **session/rate-limit/queue state** (needs replication/RDB sync or dual-write).

### Cutover Pattern
1. **Provision Azure Cache for Redis** via Terraform with Private Endpoint, TLS 1.2+, Entra ID auth (preferred over static access keys where supported), and eviction policy (`volatile-lru` vs `allkeys-lru`) matching workload semantics.
2. **Enable application-level dual-write or RDB import** (for persistent keys) and validate memory footprint, TTL behavior, and latency over VPN/ExpressRoute.
3. **Switch reads via feature flag / ConfigMap rollout** (e.g., 10% → 50% → 100% of microservices). Watch hit ratio, `evicted_keys`, connection counts, and `p95` latency.
4. **Rollback:** Flip the feature flag back to on-prem Redis immediately if error rate or cache-miss DB load spikes.

```bash
# Verify TLS connectivity & basic latency against Azure Private Endpoint Redis (port 6380)
redis-cli -h <CACHE_NAME>.redis.cache.windows.net -p 6380 --tls --latency-history -i 5
redis-cli -h <CACHE_NAME>.redis.cache.windows.net -p 6380 --tls INFO stats | grep -E 'keyspace_hits|keyspace_misses|evicted_keys'
```

---

## 5. Migration 4: Java 8 → Java 21 / Tomcat 10 & Windows Services → Linux AKS

### Java 8 → Java 21 & Tomcat 9 → Tomcat 10 Gotchas
- **`javax.*` → `jakarta.*` namespace break (Tomcat 10+):** Servlets, JPA, Bean Validation, and Mail libraries fail at runtime with `NoClassDefFoundError` unless dependencies are upgraded (or migrated with Eclipse Transformer / OpenRewrite).
- **Removed JDK modules & strict encapsulation:** JAXB/JAX-WS removed since Java 11; illegal reflective access requires clean upgrades rather than permanent `--add-opens` hacks.
- **Container memory ergonomics:** Remove legacy `-Xmx` hardcoding copied from VMs; use **`-XX:+UseContainerSupport -XX:MaxRAMPercentage=70.0`** (leaving headroom for metaspace, thread stacks, and native buffers below `limits.memory`).

### Windows Services / Scheduled Jobs → Linux AKS
- **Inventory OS dependencies:** Hardcoded `C:\` paths, CRLF line endings, Windows Integrated Auth/Kerberos, Registry config, and COM/IIS bindings.
- **Containerize portably:** Migrate scheduled jobs to **Kubernetes `CronJob`** with `concurrencyPolicy: Forbid`, explicit `activeDeadlineSeconds`, and Key Vault CSI secrets; replace file-share drops with Blob Storage / SFTP APIs.

---

## 6. Common Mistakes & Troubleshooting Matrix

| Migration | Classic Failure Mode | Fix / Prevention |
| :--- | :--- | :--- |
| **Keycloak → RHBK 26** | Changing `iss` URL silently breaks every API's JWT check (`401`) | Preserve exact public `iss` hostname or support dual issuers during transition. |
| **Kafka → KRaft** | Rolling broker #2 while broker #1 partitions are still syncing | Block automation on `UnderReplicatedPartitions == 0` and verify ISR health. |
| **On-prem → Azure Redis** | Leaving `6379` non-TLS config or forgetting `maxmemory-policy` | Enforce TLS `6380`, test `Private Endpoint` DNS from AKS pods, and verify eviction policy. |
| **Java 8 → 21 / Tomcat 10** | Mixing `javax.servlet` JARs inside Tomcat 10 (`jakarta.servlet`) | Audit transitive dependencies via `mvn dependency:tree` and upgrade Spring/Hibernate coherently. |
| **Windows → Linux AKS** | Case-sensitive file paths break (`Config.json` ≠ `config.json`) | Test on Linux containers early in CI and externalize config to env vars / mounted ConfigMaps. |

## 7. Practical Self-Check Exercises
1. **60-Second Whiteboards:** Pick **one** migration (`Keycloak`, `Kafka`, or `Redis`) and sketch the exact 5 boxes: legacy state, parallel target, sync mechanism, rollback trigger, and verification query.
2. **KRaft Safety Drill:** You have 3 Kafka brokers and 1 broker shows `UnderReplicatedPartitions: 14` after restart. Should you proceed to restart broker #2? Explain why not and list the 2 commands you run first.
3. **JWT Continuity Question:** Why does failing to import RSA signing keys (or ignoring `kid` rotation) during an IdP cutover cause a sudden `401` spike even when every user's password is valid?
4. **Java Memory Calculation:** A Java 21 Spring Boot pod has `limits.memory: 2Gi`. Pick a safe `MaxRAMPercentage` value and explain where the remaining ~500–600 MiB goes.

## 8. Official References
- Red Hat Build of Keycloak Migration & Quarkus Guide: https://docs.redhat.com/en/documentation/red_hat_build_of_keycloak/
- Apache Kafka KRaft Migration Documentation: https://kafka.apache.org/documentation/#kraft
- Azure Cache for Redis Best Practices & TLS: https://learn.microsoft.com/en-us/azure/azure-cache-for-redis/cache-best-practices
- Apache Tomcat 10 Migration Guide (`javax` → `jakarta`): https://tomcat.apache.org/migration-10.html
- Eclipse Temurin / OpenJDK Container Awareness: https://adoptium.net/
