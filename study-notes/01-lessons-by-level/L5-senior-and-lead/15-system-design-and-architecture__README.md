# 15 — System Design & Architecture Blueprints

> **Interview Structure (12-Point Framework):** Requirements → Assumptions → Architecture Diagram → Components → Security → Reliability → Scalability → Cost → Monitoring → Failure Scenarios → Trade-offs → Interview Delivery.

---

## Blueprint 01 — Production AKS Platform for 100+ Microservices

### 1. Requirements
- **Functional:** Host 100+ polyglot microservices (Java, Node.js, .NET, Python/FastAPI) across Dev, QA, UAT, Pre-Prod, Production.
- **Non-Functional:** HIPAA-grade isolation, zero plaintext secrets, 99.9%+ release reliability, horizontal scaling, observable Golden Signals, predictable upgrades.

### 2. Assumptions
- Primary Azure region + paired DR region.
- Regulated workloads cannot expose data services directly to the public internet.
- Engineering teams deploy via GitOps, not direct `kubectl` credentials.

### 3. Architecture Diagram
```mermaid
flowchart TB
  Users[Users / Partners] --> TM[Traffic Manager / Front Door]
  TM --> WAF[Application Gateway + WAF]
  WAF --> APIM[Azure APIM<br/>JWT, Claims, Rate Limiting]
  APIM --> PE[Private Link / Ingress]

  subgraph AKS["Private AKS (Azure CNI Overlay)"]
    Sys[System Pool: CoreDNS, Argo CD, Ingress]
    App[User Pool: 100+ Microservices + HPA]
    GPU[GPU Pool: Tainted for AI/ML]
  end

  PE --> App
  App --> Redis[Azure Cache for Redis<br/>Private Endpoint]
  App --> Kafka[Apache Kafka<br/>KRaft Mode]
  App --> DB[Managed Database<br/>Private Endpoint + Backup]
  AKS -. "Workload ID + CSI" .-> KV[Azure Key Vault]
  AKS --> Obs[Prometheus / Grafana / Azure Monitor / OTel]
```

### 4. Key Component Decisions
- **System vs User vs GPU Node Pools:** Isolates CoreDNS from noisy workloads and prevents ordinary services from landing on expensive GPU nodes.
- **Azure CNI Overlay:** Avoids VNet IP exhaustion while keeping high network throughput.
- **Private AKS + Private Endpoints:** Zero public data plane exposure.
- **GitOps (Argo CD):** Immutable image tags from ACR, PR-reviewed promotion, drift detection, fast `git revert`.

### 5. Security, Reliability, Scalability & Cost
- **Security:** Entra ID RBAC, Workload Identity (OIDC), Key Vault CSI, Trivy/SonarQube/Fortify/Black Duck gates, NetworkPolicies, PSS/PSA `restricted` where compatible.
- **Reliability:** Multi-AZ nodes, `PodDisruptionBudget`, `topologySpreadConstraints`, separate `startup`/`readiness`/`liveness` probes.
- **Scalability:** HPA on CPU/custom RPS metrics + Cluster Autoscaler / KEDA.
- **Cost:** Spot/burstable nodes for Dev/QA, idle scale-to-zero for test GPU pools, Log Analytics daily ingestion caps, rightsized requests.

### 6. Failure Scenarios & Trade-Offs
- **Failure 1 (Single AZ down):** Multi-AZ spreading + PDB keeps capacity live.
- **Failure 2 (Bad release):** Readiness probe blocks shift; Argo CD rollback restores previous Git commit.
- **Failure 3 (Key Vault blip):** Already-mounted secrets stay available on disk; startup retries prevent crash loops.
- **Trade-off:** Private AKS improves security posture, **but** requires self-hosted runners/bastion/VPN for CI & admin debugging.

---

## Blueprint 02 — Multi-Region Disaster Recovery (RTO / RPO Driven)

| Strategy | Relative Cost | Typical RTO | Typical RPO | When to Use |
| :--- | :--- | :--- | :--- | :--- |
| **Backup & Restore** | Lowest | Hours–Day | Hours | Dev/non-critical internal apps |
| **Pilot Light** | Low–Med | Tens of mins–Hours | Minutes–Hour | Core systems tolerating brief warm-up |
| **Warm Standby** | Med–High | Minutes | Seconds–Minutes | Regulated healthcare portals |
| **Active-Active** | Highest | Near-zero | Near-zero | Global mission-critical transactions |

### Critical Reality Check
Stateless AKS pods rebuild quickly via Terraform + Argo CD. **Real DR risk lives in stateful replication, DNS TTL caching, Key Vault keys/certs, firewall allow-lists, and untested runbooks.** Always run scheduled game-day failovers to verify real RTO!

---

## Queued Blueprints (Next Phase)
- Secure CI/CD & Supply Chain Platform
- Centralized OpenTelemetry Observability Stack
- Zero-Trust Azure Landing Zone
- Scalable Kafka (KRaft) Platform
- Internal Developer Platform (Backstage + Crossplane)
