# SRE, Observability & Incident Management

> **Level 4–5 · Prerequisites:** Level 1 Linux & Networking, AKS basics · **Estimated Time:** 34 minutes

## Learning Objectives
1. Define **SLI, SLO, SLA, and Error Budget** with concrete examples and error-budget burn-rate math.
2. Explain the **3 Pillars of Observability** (Metrics, Logs, Traces) + **OpenTelemetry**.
3. Write actionable **PromQL** and **Azure Log Analytics (KQL)** triage queries without high-cardinality explosions.
4. Run calm, structured **Incident Command & Blameless Postmortems (RCAs)**.

## 1. SLI vs. SLO vs. SLA vs. Error Budget
| Term | Plain English | Concrete Example |
| :--- | :--- | :--- |
| **SLI** (Indicator) | What you measure | % of `/api/claims` requests returning non-5xx under 500ms |
| **SLO** (Objective) | Internal reliability target | `99.9%` success over rolling 30 days (~43.2 min error budget!) |
| **SLA** (Agreement) | External contract with penalties | `99.5%` uptime promised to enterprise client |
| **Error Budget** | Allowed unreliability (`100% − SLO`) | If budget burns fast → **freeze risky feature deploys & fix reliability** |

**Error Budget Quick Math (30-Day Window ≈ 43,200 Minutes):**
- `99.0%` ("two nines") → **432 minutes** (~7.2 hours) allowed downtime / month.
- `99.9%` ("three nines") → **43.2 minutes** allowed downtime / month.
- `99.95%` → **21.6 minutes** allowed downtime / month.
- `99.99%` ("four nines") → **4.32 minutes** allowed downtime / month.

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

**Metrics vs. Logs vs. Traces — When to Use Each:**
- **Metrics (Aggregatable numbers):** Fast alerting and trend graphs (*"Is error rate rising right now?"*). Watch out for **high-cardinality labels** (never put `user_id`, `request_id`, or raw URL paths with IDs in Prometheus labels!).
- **Logs (Discrete event records):** Detailed failure context (*"Which exact SQL timeout or JWT claim failed?"*). Emit structured JSON with `trace_id`, `service`, `env`, and `status`.
- **Traces (End-to-end request waterfall):** Latency attribution across microservices (*"Which hop among 8 services added 900 ms?"*).

## 3. Useful PromQL & KQL Snippets
```promql
# 5xx HTTP error rate over 5 minutes
sum(rate(http_requests_total{status=~"5.."}[5m]))
  / sum(rate(http_requests_total[5m]))

# p95 request latency from histogram buckets
histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))

# Multi-window fast SLO burn alert concept (99.9% SLO -> error budget ratio 0.001)
# Trigger page when 1h burn rate > 14.4x AND 5m burn rate > 14.4x (reduces false pages!)
(sum(rate(http_requests_total{status=~"5.."}[1h])) / sum(rate(http_requests_total[1h]))) > (14.4 * 0.001)
and
(sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))) > (14.4 * 0.001)
```

```kusto
// Azure Log Analytics: Top crashing Kubernetes containers in last 24h
ContainerLogV2
| where TimeGenerated > ago(24h) and LogLevel in ("error", "fatal")
| summarize ErrorCount = count() by ContainerName, PodName
| top 20 by ErrorCount desc

// AKS pod OOMKilled or CrashLoopBackOff events
KubeEvents
| where TimeGenerated > ago(6h) and Reason in ("OOMKilling", "BackOff", "FailedScheduling")
| project TimeGenerated, Namespace, Name, Reason, Message
| order by TimeGenerated desc
```

## 4. Incident Command & Blameless Postmortem Checklist
1. **Mitigate first, root-cause second:** Roll back bad deploy, scale out, or fail over traffic immediately to stop user impact.
2. **Assign clear roles:** Incident Commander (coordinates), Ops Lead (runs fixes), Comms Lead (updates stakeholders on cadence).
3. **Blameless RCA:** Document timeline (UTC), trigger vs. root cause, detection gap, what worked well, and concrete **tracked action items** with owners & due dates.
4. **Never write "Engineer X should be more careful"** as a corrective action — replace human blame with automated checks, canary rollouts, policy guardrails, or alert tuning.

## 5. Common Mistakes & Troubleshooting Matrix

| Mistake | Production Impact | Better Approach |
| :--- | :--- | :--- |
| Adding `user_id` or `order_id` as a Prometheus label | Series explosion crashes Prometheus TSDB memory | Keep Prometheus labels bounded (`service`, `route_template`, `status`); put IDs in logs/traces. |
| Paging on `CPU > 80%` for 2 minutes | Alert fatigue; engineers mute PagerDuty | Alert on **multi-window SLO burn rate** or user-facing latency/error symptoms. |
| Computing `p95` by averaging per-pod averages | Mathematically wrong averages hide tail latency spikes | Aggregate histogram `_bucket` counters with `sum(...) by (le)` **before** `histogram_quantile`. |
| Dumping raw HTTP bodies into JSON logs | Leaks tokens, passwords, or HIPAA ePHI; explodes ingestion bills | Use allow-listed structured log fields and scrub headers (`Authorization`, `Cookie`). |
| Writing `rate()` over too short a window (e.g. `15s`) | Flat zeros or noisy spikes when scrape interval is `15–30s` | Use a window at least **4× the scrape interval** (e.g. `[2m]`–`[5m]`). |

## 6. Practical Self-Check Exercises
1. **Error Budget Calculation:** If your checkout service has a `99.95%` availability SLO over 30 days and suffers an 18-minute outage on day 4, how many minutes of error budget remain? What policy decision should the team make?
2. **High-Cardinality Review:** Spot the bad label in `http_requests_total{method="GET", path="/users/918273", status="200"}` and explain how to fix it in FastAPI/Spring Boot instrumentation.
3. **PromQL Check:** Rewrite `avg(http_request_duration_p95)` into the correct Prometheus histogram query pattern and explain why averaging precomputed percentiles misleads during outages.
4. **Blameless RCA Drill:** An unreviewed Terraform `apply` wiped a staging subnet. Draft one **systemic** preventive action item (CI/policy/state lock) rather than a human blame sentence.

## 7. Official References
- Google SRE Books (Free Online): https://sre.google/books/
- OpenTelemetry Documentation: https://opentelemetry.io/docs/
- Prometheus Documentation: https://prometheus.io/docs/introduction/overview/
- Grafana Alerting & Multi-Window Burn Rates: https://grafana.com/docs/grafana/latest/alerting/
- Azure Monitor KQL Reference: https://learn.microsoft.com/en-us/azure/azure-monitor/logs/get-started-queries
