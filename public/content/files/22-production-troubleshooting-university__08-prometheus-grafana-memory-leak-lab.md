# Prometheus & Grafana Memory Leak Detection Playbook & Alert Rules

> **Level 4 · Module 22.8 · Status:** `Needs Hands-On Validation` — test the PromQL expressions, recording rules, and alert thresholds in your local Prometheus/Grafana lab (see [`Lab 03`](../labs/03-otel-prometheus-grafana-local-lab.md)) before enabling PagerDuty routing in production.

---

## 1. The 5 Memory Graph Shapes Every SRE Must Recognize

Stop staring at raw MB numbers. Look at the **shape** of `container_memory_working_set_bytes` and `container_memory_rss` over **6h–7d**:

| Graph Shape | Visual Signature | Likely Root Cause | Action |
| :--- | :--- | :--- | :--- |
| **1. Steady Sawtooth** | Rises, drops cleanly back to **same floor** on GC | Normal JVM / Node.js / Go garbage collection | Healthy — do **not** page! |
| **2. Warmup Plateau** | Climbs for 15–45 min after boot, then flatlines | Cache loading, JIT compilation, ML model weights | Compare against baseline; adjust `limits` if too tight |
| **3. Traffic-Correlated Wave** | Rises and falls proportionally with RPS | Per-request buffers / concurrent workers | Healthy if bounded; monitor peak headroom & HPA |
| **4. Rising-Floor Staircase / Linear Slope** | Climbs steadily even when traffic is flat; **only resets on pod restart** | **True memory leak** (heap or native) | Isolate pod → run Lesson 22.7 profiler |
| **5. `usage` ≫ `working_set` / `rss`** | `usage_bytes` nears limit while `rss` stays flat | Linux page cache (`file` cache) from I/O | Ignore `usage_bytes` — check `inactive_file` & `shmem` |

---

## 2. Production-Grade Prometheus Recording & Alert Rules

Save as `k8s-memory-leak-alerts.yaml` (Prometheus Operator `PrometheusRule` CRD — adapt namespace/labels to your cluster):

```yaml
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: memory-leak-and-oom-rules
  namespace: monitoring
spec:
  groups:
    - name: kubernetes.memory.diagnostics
      interval: 60s
      rules:
        # Recording rule: precompute memory saturation ratio (keeps dashboards fast!)
        - record: pod_container:memory_working_set_ratio
          expr: |
            sum by (cluster, namespace, pod, container) (
              container_memory_working_set_bytes{container!="", image!=""}
            )
            /
            sum by (cluster, namespace, pod, container) (
              kube_pod_container_resource_limits{resource="memory", container!=""}
            )

        # Warning (Ticket): Gradual memory leak slope detected over 6 hours
        - alert: ContainerProbableMemoryLeak
          expr: |
            (
              deriv(container_memory_rss{container!="", image!=""}[6h]) > 0
            )
            and
            (
              predict_linear(container_memory_working_set_bytes{container!="", image!=""}[4h], 24 * 3600)
              >
              kube_pod_container_resource_limits{resource="memory", container!=""}
            )
            and
            (
              pod_container:memory_working_set_ratio > 0.50
            )
          for: 30m
          labels:
            severity: warning
          annotations:
            summary: "Probable memory leak in {{ $labels.namespace }}/{{ $labels.pod }} ({{ $labels.container }})"
            description: "RSS shows positive 6h growth and predicted working set crosses limits.memory within 24h. Do NOT just raise limits — capture heap/native profile (Module 22.7)."

        # Critical (Page): Imminent OOMKill (< 2h predicted)
        - alert: ContainerOOMImminent
          expr: |
            pod_container:memory_working_set_ratio > 0.85
            and
            predict_linear(container_memory_working_set_bytes{container!="", image!=""}[1h], 2 * 3600)
            >
            kube_pod_container_resource_limits{resource="memory", container!=""}
          for: 10m
          labels:
            severity: critical
          annotations:
            summary: "Imminent OOMKill in {{ $labels.namespace }}/{{ $labels.pod }}"
            description: "Working set exceeds 85% of limit and is trending past 100% within 2 hours."

        # Critical (Page): Confirmed OOMKilled terminations
        - alert: ContainerOOMKilled
          expr: |
            increase(kube_pod_container_status_restarts_total{container!=""}[15m]) > 0
            and on (namespace, pod, container)
            kube_pod_container_status_last_terminated_reason{reason="OOMKilled"} == 1
          for: 1m
          labels:
            severity: critical
          annotations:
            summary: "Container OOMKilled: {{ $labels.namespace }}/{{ $labels.pod }} ({{ $labels.container }})"
            description: "Check kubectl describe pod, cgroup memory.stat, and runtime memory trend before increasing limits."
```

> **Noise-Control Tip:** Notice how `ContainerProbableMemoryLeak` combines **three** conditions (`deriv(rss) > 0` **AND** `predict_linear` hits limit within 24h **AND** already above `50%`). That prevents noisy alerts on freshly booted services warming up from 100Mi → 200Mi inside a `2Gi` limit!

---

## 3. Essential Grafana Memory Diagnostics Dashboard Layout

Build a single **Memory Forensics** row with these **6 panels** (template variables: `$cluster`, `$namespace`, `$pod`):

| Panel | Type | PromQL Query | Why It Matters |
| :--- | :--- | :--- | :--- |
| **1. Working Set vs. Limit** | Time series | `container_memory_working_set_bytes` + `kube_pod_container_resource_limits{resource="memory"}` | Shows exact proximity to OOMKill |
| **2. Memory Bucket Split** | Stacked area | `container_memory_rss`, `container_memory_cache`, `container_memory_mapped_file` | Separates real app growth (`rss`) from page cache |
| **3. RSS Growth Slope (MiB/hr)** | Time series | `deriv(container_memory_rss[2h]) * 3600 / 1024 / 1024` | Instantly flags leaks even before 80% threshold |
| **4. Restarts & OOM Events** | State timeline / Annotations | `changes(kube_pod_container_status_restarts_total[5m])` + `OOMKilled` reason | Correlates sawtooth cliffs with exact restart timestamps |
| **5. Request Rate vs. RSS Overlay** | Dual-axis series | RPS rate vs. `container_memory_rss` | Proves whether growth is *traffic-driven* or a *leak under flat traffic* |
| **6. Node Available RAM & Pressure** | Stat / Gauge | `node_memory_MemAvailable_bytes` + `kube_node_status_condition{condition="MemoryPressure"}` | Spots `CONSTRAINT_NONE` node-level starvation |

### Bonus: Runtime-Specific Metrics to Add (When Instrumented)
- **JVM (Micrometer / OpenTelemetry):** `jvm_memory_used_bytes{area="heap"}` vs `area="nonheap"`, `jvm_gc_pause_seconds_count`, `jvm_buffer_memory_used_bytes{id="direct"}`
- **Node.js (`prom-client`):** `nodejs_heap_size_used_bytes`, `nodejs_external_memory_bytes`, `nodejs_eventloop_lag_seconds`
- **Python (`prometheus_client`):** `process_resident_memory_bytes`, `python_gc_objects_collected_total`

---

## 4. Common Monitoring Pitfalls
1. **Using `container_memory_working_set_bytes{container!=""}` without `image!=""`:** Older cAdvisor versions emit duplicate series for pause/sandbox containers and pod cgroups!
2. **Short `predict_linear` windows (e.g., `[5m]`):** A single brief traffic spike triggers false `ContainerOOMImminent` alerts. Use `[1h]`–`[4h]` windows for leak trends.
3. **High-cardinality `pod` labels retained forever without recording rules:** Pre-aggregate by Deployment/workload or limit retention on raw pod metrics.
4. **No Grafana Annotations for Deployments:** Always overlay Argo CD / GitHub Actions release timestamps so you immediately spot *"leak began right after v2.4.0 rolled out!"*

---

## 5. Practical Self-Check Exercise
1. In your local Prometheus/Grafana stack (`Lab 03`), query `process_resident_memory_bytes` and `container_memory_working_set_bytes`, then plot `deriv(process_resident_memory_bytes[15m]) * 3600` to observe MiB/hour change.
2. Explain why comparing **Panel 2 (`rss` vs `cache`)** and **Panel 5 (RPS vs `rss`)** prevents 90% of false-positive memory leak escalations.
3. Run `promtool check rules k8s-memory-leak-alerts.yaml` locally to verify YAML and PromQL syntax before deploying to Kubernetes.

## 6. Official References
- Prometheus Query Functions (`deriv`, `predict_linear`): https://prometheus.io/docs/prometheus/latest/querying/functions/
- Prometheus Alerting Rules & `promtool`: https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/
- Grafana Dashboards & Annotations: https://grafana.com/docs/grafana/latest/dashboards/
- Kubernetes Metrics Server & kube-state-metrics: https://github.com/kubernetes/kube-state-metrics

## 7. Interview Questions
1. **Why does combining `deriv(rss[6h]) > 0` with `predict_linear` produce far fewer false alarms than a static `memory > 80%` alert?**
2. **Which exact Prometheus metric differentiates a Linux page-cache surge from a JVM/Python heap leak?**
3. **Why should you always overlay deployment timestamps as annotations on a Grafana memory forensics dashboard?**
