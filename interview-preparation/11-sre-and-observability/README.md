# SRE, Observability & Incident Management

> **Level 4–5 · Prerequisites:** Level 1 Linux & Networking, AKS basics · **Estimated Time:** 24 minutes

## Learning Objectives
1. Define **SLI, SLO, SLA, and Error Budget** with concrete examples.
2. Explain the **3 Pillars of Observability** (Metrics, Logs, Traces) + **OpenTelemetry**.
3. Run calm, structured **Incident Command & Blameless Postmortems (RCAs)**.

## 1. SLI vs. SLO vs. SLA vs. Error Budget
| Term | Plain English | Concrete Example |
| :--- | :--- | :--- |
| **SLI** (Indicator) | What you measure | % of `/api/claims` requests returning non-5xx under 500ms |
| **SLO** (Objective) | Internal reliability target | `99.9%` success over rolling 30 days (~43.2 min error budget!) |
| **SLA** (Agreement) | External contract with penalties | `99.5%` uptime promised to enterprise client |
| **Error Budget** | Allowed unreliability (`100% − SLO`) | If budget burns fast → **freeze risky feature deploys & fix reliability** |

## 2. The Modern Observability Stack (2026)
```mermaid
flowchart LR
    Apps[Spring Boot / FastAPI / AKS] -->|OTLP SDK / Auto-Inst| OTel[OpenTelemetry Collector<br/>Vendor-Neutral Pipeline]
    OTel --> Prom[Prometheus / Managed Prom<br/>Metrics + PromQL]
    OTel --> Trace[Tempo / App Insights<br/>Distributed Traces]
    OTel --> Logs[Log Analytics / Loki<br/>Structured JSON Logs - NO PHI!]
    Prom --> Graf[Grafana Dashboards &<br/>Burn-Rate Alertmanager]
```
- **Golden Signals (Google SRE):** **Latency**, **Traffic**, **Errors**, **Saturation**.
- **Alert on Symptoms, Not Causes:** Page humans when users experience elevated errors or fast SLO burn rate — **not** simply because one pod hit 80% CPU temporarily.
- **HIPAA Safety Rule:** Never dump request bodies, SSNs, tokens, or ePHI into structured logs or trace attributes!

## 3. Useful PromQL & KQL Snippets
```promql
# 5xx HTTP error rate over 5 minutes
sum(rate(http_requests_total{status=~"5.."}[5m]))
  / sum(rate(http_requests_total[5m]))

# p95 request latency from histogram buckets
histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))
```
```kusto
// Azure Log Analytics: Top crashing Kubernetes containers in last 24h
ContainerLogV2
| where TimeGenerated > ago(24h) and LogLevel in ("error", "fatal")
| summarize ErrorCount = count() by ContainerName, PodName
| top 20 by ErrorCount desc
```

## 4. Incident Command & Blameless Postmortem Checklist
1. **Mitigate first, root-cause second:** Roll back bad deploy, scale out, or fail over traffic immediately to stop user impact.
2. **Assign clear roles:** Incident Commander (coordinates), Ops Lead (runs fixes), Comms Lead (updates stakeholders on cadence).
3. **Blameless RCA:** Document timeline (UTC), trigger vs. root cause, detection gap, what worked well, and concrete **tracked action items** with owners & due dates.

## Official References
- Google SRE Books (Free Online): https://sre.google/books/
- OpenTelemetry Documentation: https://opentelemetry.io/docs/
- Prometheus Documentation: https://prometheus.io/docs/introduction/overview/
