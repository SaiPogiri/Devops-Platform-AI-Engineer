# KEDA: Event-Driven Autoscaling for Kafka, Queues & AI Workloads

> **Level 4–5 · Prerequisites:** Kubernetes HPA, Kafka/Queues, Observability · **Estimated Time:** 30 minutes
>
> **Why This Matters in 2026:** Classic Kubernetes **HPA** only watches CPU/RAM — which completely misses **Kafka consumer lag**, **Azure Service Bus depth**, **FastAPI/GPU queue backlogs**, and **off-hours scale-to-zero** FinOps savings. **KEDA** extends HPA cleanly with 60+ event scalers.

## Learning Objectives
1. Explain **when HPA fails** and how **KEDA** bridges external metrics to Kubernetes **scale-to-zero and burst scaling**.
2. Configure a production **`ScaledObject`** targeting **Kafka consumer lag** (respecting partition count ceilings!).
3. Combine **KEDA** with **GPU AKS node pools** and **Cluster Autoscaler** without causing thrashing or cold-start outages.
4. Debug `ScaledObject` `Ready: False`, flapping replicas, and authentication failures (`TriggerAuthentication` + Workload Identity).

## Companion Manifest
- [`keda-kafka-scaledobject.yaml`](./keda-kafka-scaledobject.yaml) — Sample Kafka consumer lag `ScaledObject` capped safely to match topic partition count (`Needs Hands-On Validation`).

## 1. How KEDA Works Under the Hood
```mermaid
flowchart LR
    Src[(Kafka Lag / Service Bus<br/>Redis List / PromQL)] --> Op[KEDA Operator<br/>Scale 0 ↔ 1]
    Op --> Metrics[KEDA Metrics Adapter<br/>Custom Metrics API]
    Metrics --> HPA[Generated Kubernetes HPA<br/>Scale 1 ↔ N]
    HPA --> Deploy[FastAPI / Worker Deployment]
```
- **`0 → 1` and `1 → 0`:** Handled directly by the **KEDA Operator** (native HPA refuses to scale from `0`!).
- **`1 → N`:** Handled by a **standard Kubernetes HPA** managed automatically by KEDA using the custom external metric.
- **TriggerAuthentication:** Uses **Entra Workload Identity** (`azure-workload`) or Secret references so credentials stay out of `ScaledObject` specs.

## 2. Production Kafka & Cron Scaling Rules
```bash
# Inspect KEDA ScaledObject health & generated HPA after deploying
kubectl get scaledobject -n prod-events
kubectl describe scaledobject claims-consumer-scaler -n prod-events
kubectl get hpa -n prod-events

# Check KEDA operator logs when a trigger fails to connect or auth breaks
kubectl logs -n keda deploy/keda-operator --tail=100
```

**Three High-Signal Rules for Interviews:**
1. **Never set `maxReplicaCount` higher than Kafka topic partitions** — extra consumer pods in the same group sit completely idle and waste memory!
2. **Tune `cooldownPeriod` & `stabilizationWindowSeconds`** so brief lag spikes or rolling deployments do not thrash pods up and down every 15 seconds.
3. **Avoid duplicate autoscalers:** Never attach **both** a manual `HorizontalPodAutoscaler` and a KEDA `ScaledObject` to the exact same `Deployment` — they fight each other constantly!

## 3. Using KEDA for AI & FinOps Workloads
- **GPU inference workers:** Scale queue-backed batch inference from `0` to `N` pods overnight → Cluster Autoscaler brings tainted GPU VMs up only while jobs wait, cutting idle spend dramatically.
- **Scheduled Dev/QA scale-to-zero (`cron` trigger):** Scale non-prod microservices to `0` nights/weekends without deleting manifests or breaking Argo CD (`ignoreDifferences` on `/spec/replicas`!).
- **Prometheus scaler:** Scale FastAPI services on **`http_requests_in_flight`** or **request queue latency** instead of noisy CPU spikes during model calls.

## 4. Common Mistakes & Troubleshooting Matrix

| Symptom | Likely Root Cause | Fix |
| :--- | :--- | :--- |
| Kafka lag hits 100k, pods stuck at `maxReplicaCount` | `maxReplicaCount` hit topic partition limit (or lower ceiling) | Increase Kafka partitions first (careful with key ordering!) and check consumer processing bottleneck. |
| Pods constantly oscillate `1 → 5 → 1` | Aggressive `cooldownPeriod` or `lagThreshold` too small | Increase `cooldownPeriod` (e.g., `300s`) and add HPA `scaleDown.stabilizationWindowSeconds`. |
| `ScaledObject` shows `READY: False` / auth error | Mismatched `TriggerAuthentication` or Workload Identity / TLS CA cert | Check `keda-operator` logs and test broker connectivity from the `keda` namespace (`NetworkPolicy`!). |
| Argo CD keeps resetting KEDA-scaled replicas back to `1` | `spec.replicas` committed in Git without `ignoreDifferences` | Omit `spec.replicas` from Deployment manifest or ignore `/spec/replicas` in Argo CD. |

## 5. Practical Self-Check Exercises
1. **Partition Ceiling Math:** A Kafka topic has **8 partitions** and your `ScaledObject` sets `maxReplicaCount: 20` with `lagThreshold: "500"`. What actually happens when lag hits 50,000 messages?
2. **HPA Conflict Bug:** Your team keeps an existing CPU-based HPA *and* adds a KEDA `ScaledObject` for queue depth. Why does Kubernetes reject/thrash this, and how do you combine both triggers cleanly inside **one** `ScaledObject`?
3. **Argo CD Integration:** Name the exact two configuration choices that prevent Argo CD `selfHeal: true` from wiping out KEDA's live replica counts.
4. **AI Queue Design:** Sketch how KEDA + a tainted `min_count=0` GPU node pool cuts monthly GPU cost for an asynchronous document-extraction pipeline.

## 6. Official References
- KEDA Official Documentation: https://keda.sh/docs/
- KEDA Apache Kafka Scaler: https://keda.sh/docs/latest/scalers/apache-kafka/
- KEDA AKS Add-On Overview: https://learn.microsoft.com/en-us/azure/aks/keda-about
- KEDA TriggerAuthentication & Workload Identity: https://keda.sh/docs/latest/concepts/authentication/
