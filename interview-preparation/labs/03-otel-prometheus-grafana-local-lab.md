# Lab 03 — Local OpenTelemetry, Prometheus & Grafana Observability Stack

**Cost Warning:** **Free / Local Only** — runs entirely inside Docker Compose on your laptop.

## 1. Objective
Understand how **metrics, logs, and traces** flow through an **OpenTelemetry Collector** into **Prometheus** and **Grafana** so you can confidently answer modern SRE & Observability interview rounds.

## 2. Prerequisites
- Docker + Docker Compose v2
- ~1.5 GB free RAM

## 3. Architecture
```mermaid
flowchart LR
  App[Sample Service<br/>OTLP Exporter] --> OTel[OpenTelemetry Collector<br/>4317 gRPC / 4318 HTTP]
  OTel --> Prom[Prometheus<br/>Scrape :8889]
  Prom --> Graf[Grafana<br/>Dashboards & Alerts]
```

## 4. Minimal Collector Config (`otel-collector-config.yaml`)
```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  batch: {}

exporters:
  prometheus:
    endpoint: "0.0.0.0:8889"
  debug:
    verbosity: basic

service:
  pipelines:
    metrics:
      receivers: [otlp]
      processors: [batch]
      exporters: [prometheus, debug]
    traces:
      receivers: [otlp]
      processors: [batch]
      exporters: [debug]
```

## 5. Minimal `docker-compose.yaml`
```yaml
services:
  otel-collector:
    image: otel/opentelemetry-collector:0.114.0
    command: ["--config=/etc/otel/config.yaml"]
    volumes:
      - ./otel-collector-config.yaml:/etc/otel/config.yaml:ro
    ports:
      - "4317:4317"
      - "4318:4318"
      - "8889:8889"

  prometheus:
    image: prom/prometheus:v3.0.1
    ports:
      - "9090:9090"

  grafana:
    image: grafana/grafana:11.3.1
    ports:
      - "3001:3000"
```

## 6. Validation
```bash
docker compose up -d
curl -sf http://localhost:8889/metrics | head -n 20
curl -sf http://localhost:9090/-/ready
```

## 7. Key SRE Interview Takeaways
- **Why run an OTel Collector instead of exporting directly from every microservice?** Centralizes batching, retries, PII scrubbing/redaction (critical for HIPAA!), sampling, and vendor portability (swap Azure Monitor ↔ New Relic ↔ Grafana Cloud without recompiling apps).
- **Trace correlation:** Pass `trace_id` inside structured JSON logs so jumping from a spike in Prometheus → Grafana → trace → log takes seconds.

## 8. Cleanup
```bash
docker compose down -v
```

## 9. Official Documentation
- OpenTelemetry Collector: https://opentelemetry.io/docs/collector/
- Prometheus: https://prometheus.io/docs/introduction/overview/
- Grafana: https://grafana.com/docs/
