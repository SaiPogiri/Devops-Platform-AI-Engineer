# AI Platform Engineering, GenAI, MLOps & LLMOps

> **Level 6 — Specialist & Architect · Prerequisites:** AKS, APIM AI Gateway, Security & Observability · **Estimated Time:** 35 minutes

## Learning Objectives
1. Explain **LLMs, Tokens, Embeddings, Vector Search, RAG, Agents & MCP** in plain engineering terms.
2. Compare **Azure AI Foundry vs. AWS Bedrock vs. Google Vertex AI**.
3. Architect secure **GPU AKS node pools**, **AI Gateway policies**, **MLflow/LLMOps**, and **AI Security** (prompt injection, PII redaction, token FinOps).
4. Troubleshoot GPU scheduling (`Pending`), CUDA/OOM crashes, `429` TPM throttling, and RAG retrieval drift.

## 1. Plain-English Glossary of AI Infrastructure
- **Token:** Chunk of text (~3/4 of an English word) billed per input & output.
- **Embedding:** Numeric vector representing meaning — similar sentences sit close together in vector space.
- **RAG (Retrieval-Augmented Generation):** Searches your private approved documents (e.g., **Azure AI Search**) first, then passes relevant snippets to the LLM so answers stay grounded and current without retraining the model.
- **AI Agent:** An LLM equipped with controlled **tools** (APIs, DB lookups, tickets) that plans steps iteratively.
- **MCP (Model Context Protocol):** Open standardized protocol for connecting AI agents cleanly to external tools and data sources.
- **TTFT / TPOT:** **Time to First Token** (perceived responsiveness) and **Time Per Output Token** (streaming generation speed).

## 2. Production RAG & Agent Architecture
```mermaid
flowchart LR
    User[App / User] --> APIM[Azure APIM AI Gateway<br/>JWT · TPM · Guardrails]
    APIM --> Agent[FastAPI Agent on AKS<br/>Non-Root · Workload Identity]
    Agent --> Search[(Azure AI Search<br/>Private Endpoint + ACLs)]
    Agent --> Model[Azure AI Foundry / GPU AKS<br/>Private Endpoint]
    Agent -.-> Trace[OTel + llm-emit-token-metric<br/>Latency, Cost & Eval Metrics]
```

**Why Put an AI Gateway (APIM / LiteLLM / Envoy AI Gateway) in Front of LLMs?**
- Enforces **per-team TPM (tokens-per-minute)** quotas so one runaway loop cannot drain the org budget.
- Centralizes **JWT auth, content safety, PII redaction**, semantic caching, and fallback routing across regions.
- Emits consistent **token cost & latency telemetry** keyed by tenant/app without changing every microservice SDK.

## 3. Managed AI Platforms Compared
| Capability | Azure AI Foundry | AWS Bedrock | Google Vertex AI |
| :--- | :--- | :--- | :--- |
| **Best Fit** | Microsoft/Entra/HIPAA enterprises | AWS-native IAM/VPC platforms | GCP/BigQuery/Gemini/GKE shops |
| **Private Access** | Azure Private Link + VNet | AWS PrivateLink | Private Service Connect |
| **Identity** | Managed Identity / Entra ID | IAM Roles / IRSA | Workload Identity Federation |
| **Model Ops** | Prompt Flow, Evals, Content Safety | Guardrails, Knowledge Bases | Model Garden, Pipelines |

## 4. GPU Node Pool Scheduling & LLMOps Best Practices
- **Taint GPU nodes** (`nvidia.com/gpu=true:NoSchedule`) so regular microservices never waste expensive GPU VMs.
- **Autoscale to `min_count = 0`** in Dev/QA to prevent idle spend.
- **LLMOps differences from classic MLOps:** Track prompt versions, eval datasets, hallucination/groundedness scores, token cost per feature, TTFT (time-to-first-token), and safety block rates — not just model accuracy!
- **AI Security (OWASP LLM Top 10):** Prompt injection, sensitive data disclosure, excessive agency (least-privilege tool scopes!), and insecure output handling.

```yaml
# Minimal AKS GPU workload scheduling snippet (matches tainted GPU pool)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: embedding-server
  namespace: ai-platform
spec:
  replicas: 1
  template:
    spec:
      serviceAccountName: embedding-sa
      tolerations:
        - key: "nvidia.com/gpu"
          operator: "Equal"
          value: "true"
          effect: "NoSchedule"
      nodeSelector:
        accelerator: nvidia-gpu
      containers:
        - name: inference
          image: mcr.microsoft.com/oss/example/inference:pinned-digest
          resources:
            requests:
              nvidia.com/gpu: "1"
              memory: "16Gi"
              cpu: "4"
            limits:
              nvidia.com/gpu: "1"
              memory: "24Gi"
```

```bash
# Quick GPU node & pod triage commands
kubectl get nodes -L accelerator,kubernetes.azure.com/agentpool
kubectl describe node <GPU_NODE> | grep -A 8 -E 'Allocatable|Taints'
kubectl get pods -n ai-platform -o wide
kubectl exec -n ai-platform <POD_NAME> -- nvidia-smi
```

## 5. Common Mistakes & Troubleshooting Matrix

| Symptom | Likely Root Cause | Resolution |
| :--- | :--- | :--- |
| GPU pod stuck in `Pending` | Missing `tolerations` matching `nvidia.com/gpu=true:NoSchedule`, or quota limit reached | Inspect `kubectl describe pod` Events; match toleration + `nodeSelector`, verify Azure regional GPU vCPU quota. |
| Regular web API lands on expensive GPU node | GPU pool created without a taint | Add `NoSchedule` taint to GPU pool and restrict GPU workloads explicitly via `tolerations`. |
| Burst of `429 Too Many Requests` on Azure OpenAI / Foundry | Single-region TPM quota exhausted by large prompts or retry storm | Add APIM `azure-openai-token-limit`, shorten retrieved RAG chunks, and use exponential backoff + multi-region circuit breaker. |
| RAG leaks documents a user shouldn't see | Vector index missing document-level ACL metadata filters | Filter search queries by the caller's verified JWT group/tenant claims **before** passing context to the LLM. |
| Unbounded monthly LLM bill | No per-team token budget, missing `max_tokens`, or verbose system prompts in loops | Cap `max_tokens`, emit token metrics per app/env, cache repetitive queries, and alert on daily spend anomalies. |

## 6. Practical Self-Check Exercises
1. **RAG vs. Fine-Tuning Trade-Off:** Your company's HR policy PDFs change every week. Explain in 3 sentences why **RAG with document-level ACLs** beats fine-tuning the base LLM weights.
2. **GPU Scheduling Bug:** A Deployment requests `nvidia.com/gpu: 1` but stays `Pending` even though your GPU node pool has `min_count = 0`. List the 3 things you inspect first (`tolerations`, cluster autoscaler logs, regional vCPU quota).
3. **OWASP LLM Security Review:** An AI agent connected to an MCP database tool allows raw SQL strings generated by the model. Name the vulnerability class and describe two guardrails (read-only parameterized tools + human approval for mutations).
4. **FinOps Estimation:** If an app processes 50,000 requests/day averaging 2,000 input tokens and 300 output tokens, explain how prompt caching and chunk-size tuning directly shrink monthly cost and TTFT.

## 7. Official References
- Azure AI Foundry Documentation: https://learn.microsoft.com/en-us/azure/ai-foundry/
- AKS GPU Node Pools: https://learn.microsoft.com/en-us/azure/aks/gpu-cluster
- Azure APIM AI Gateway Capabilities: https://learn.microsoft.com/en-us/azure/api-management/genai-gateway-capabilities
- MLflow Documentation: https://mlflow.org/docs/latest/index.html
- OWASP Top 10 for LLM Applications: https://genai.owasp.org/llm-top-10/
