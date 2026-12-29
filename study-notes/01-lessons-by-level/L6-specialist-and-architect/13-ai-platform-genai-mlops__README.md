# AI Platform Engineering, GenAI, MLOps & LLMOps

> **Level 6 — Specialist & Architect · Prerequisites:** AKS, APIM AI Gateway, Security & Observability · **Estimated Time:** 25 minutes

## Learning Objectives
1. Explain **LLMs, Tokens, Embeddings, Vector Search, RAG, Agents & MCP** in plain engineering terms.
2. Compare **Azure AI Foundry vs. AWS Bedrock vs. Google Vertex AI**.
3. Architect secure **GPU AKS node pools**, **MLflow/LLMOps**, and **AI Security** (prompt injection, PII redaction, token FinOps).

## 1. Plain-English Glossary of AI Infrastructure
- **Token:** Chunk of text (~3/4 of an English word) billed per input & output.
- **Embedding:** Numeric vector representing meaning — similar sentences sit close together in vector space.
- **RAG (Retrieval-Augmented Generation):** Searches your private approved documents (e.g., **Azure AI Search**) first, then passes relevant snippets to the LLM so answers stay grounded and current without retraining the model.
- **AI Agent:** An LLM equipped with controlled **tools** (APIs, DB lookups, tickets) that plans steps iteratively.
- **MCP (Model Context Protocol):** Open standardized protocol for connecting AI agents cleanly to external tools and data sources.

## 2. Production RAG & Agent Architecture
```mermaid
flowchart LR
    User[App / User] --> APIM[Azure APIM AI Gateway<br/>JWT · TPM · Guardrails]
    APIM --> Agent[FastAPI Agent on AKS<br/>Non-Root · Workload Identity]
    Agent --> Search[(Azure AI Search<br/>Private Endpoint + ACLs)]
    Agent --> Model[Azure AI Foundry / GPU AKS<br/>Private Endpoint]
    Agent -.-> Trace[OTel + llm-emit-token-metric<br/>Latency, Cost & Eval Metrics]
```

## 3. Managed AI Platforms Compared
| Capability | Azure AI Foundry | AWS Bedrock | Google Vertex AI |
| :--- | :--- | :--- | :--- |
| **Best Fit** | Microsoft/Entra/HIPAA enterprises | AWS-native IAM/VPC platforms | GCP/BigQuery/Gemini/GKE shops |
| **Private Access** | Azure Private Link + VNet | AWS PrivateLink | Private Service Connect |
| **Identity** | Managed Identity / Entra ID | IAM Roles / IRSA | Workload Identity Federation |
| **Model Ops** | Prompt Flow, Evals, Content Safety | Guardrails, Knowledge Bases | Model Garden, Pipelines |

## 4. GPU Node Pool & MLOps/LLMOps Best Practices
- **Taint GPU nodes** (`nvidia.com/gpu=true:NoSchedule`) so regular microservices never waste expensive GPU VMs.
- **Autoscale to `min_count = 0`** in Dev/QA to prevent idle spend.
- **LLMOps differences from classic MLOps:** Track prompt versions, eval datasets, hallucination/groundedness scores, token cost per feature, TTFT (time-to-first-token), and safety block rates — not just model accuracy!
- **AI Security (OWASP LLM Top 10):** Prompt injection, sensitive data disclosure, excessive agency (least-privilege tool scopes!), and insecure output handling.

## Official References
- Azure AI Foundry: https://learn.microsoft.com/en-us/azure/ai-foundry/
- MLflow Documentation: https://mlflow.org/docs/latest/index.html
- AKS GPU Node Pools: https://learn.microsoft.com/en-us/azure/aks/gpu-cluster
