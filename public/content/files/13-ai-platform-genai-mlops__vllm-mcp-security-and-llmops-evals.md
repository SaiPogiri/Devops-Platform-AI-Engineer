# 2026 AI Platform Deep Dive: vLLM Serving, MCP Security & LLMOps Evaluations

> **Level 6 — Specialist & Architect · Prerequisites:** AI Foundry/GPU AKS, FastAPI, APIM, IAM/OAuth2 · **Estimated Time:** 38 minutes
>
> **Resume Alignment:** Builds directly on your Wipro work deploying **Azure AI Foundry, FastAPI agentic apps, APIM AI Gateway, and GPU AKS node pools** — adding the exact 2026 topics senior AI Platform interviewers probe next.

## Learning Objectives
1. Explain how **vLLM (PagedAttention & continuous batching)** outperforms naive PyTorch/Transformers serving on GPU AKS.
2. Size **GPU VRAM** roughly before ordering expensive VMs and diagnose **CUDA OOM**, cold-start pull latency, and high **TTFT**.
3. Secure **MCP (Model Context Protocol)** servers and AI agent tools against **prompt injection, SSRF, and excessive agency**.
4. Design repeatable **LLMOps evaluation gates** in CI/CD and compare **Azure APIM vs. LiteLLM / Envoy AI Gateway**.

## 1. Self-Hosted Open-Weight Serving: Why **vLLM** Wins on GPU AKS
When running open-weight models (e.g., Llama, Qwen, Mistral) on AKS GPU pools:
- **Naive serving problem:** Processes requests sequentially or pads batches statically, wasting GPU memory on fragmented KV cache → low throughput and high cost per token.
- **vLLM solution:** **PagedAttention** manages attention KV cache in non-contiguous blocks (like OS virtual memory paging!) + **continuous batching** inserts new requests on every token step instead of waiting for the slowest prompt to finish.

**Quick GPU VRAM Sizing Rule of Thumb (Memorize for Interviews!):**
- `FP16 / BF16` weights ≈ **`2 GB per billion parameters`** (e.g., 8B model ≈ **16 GB** just for weights — add ~30–50% headroom for KV cache + activations → `24 GB` GPU tight, `40–80 GB` comfortable!).
- `4-bit quantized (AWQ/GPTQ)` weights ≈ **`0.5–0.7 GB per billion parameters`** (trades slight accuracy loss for dramatic cost reduction).

```yaml
# Minimal concept snippet for vLLM Deployment on a tainted AKS GPU pool
# Needs Hands-On Validation before production use (verify image digest & GPU SKU)
args:
  - "--model=/models/approved-model"
  - "--max-model-len=8192"
  - "--gpu-memory-utilization=0.90"
  - "--dtype=bfloat16"
resources:
  requests:
    nvidia.com/gpu: "1"
    memory: "32Gi"
  limits:
    nvidia.com/gpu: "1"
    memory: "48Gi"
```

> **Large Image & Model Cold-Start Trick:** Pulling a 15 GB CUDA container + 16 GB model weights from Blob takes minutes during autoscaling! Pre-stage weights on a **ReadOnlyMany cached volume / Azure Managed Disk snapshot**, pin image digests, and warm minimum replicas during business hours.

## 2. Securing **MCP (Model Context Protocol)** & Agentic Tools
MCP standardizes how AI agents discover and call external APIs, databases, and tickets. That power creates severe new blast radius if wired naively:

```mermaid
flowchart LR
    User[Authenticated User] --> APIM[AI Gateway<br/>JWT · TPM · Safety]
    APIM --> Agent[FastAPI Agent<br/>Max Steps + Input Filter]
    Agent -->|Scoped Short-Lived Token| MCP[MCP Tool Server<br/>Allow-Listed Read-Only Tools]
    MCP --> Guard[Param Validation +<br/>Human Approval for Mutations]
    Guard --> Sys[(Approved Internal APIs /<br/>Vector Search with ACLs)]
```

**5 Non-Negotiable MCP Security Controls:**
1. **Least-privilege tool scopes:** Separate `read_claim_status` from `modify_claim` — never attach an admin DB credential to an LLM agent!
2. **Pass caller identity down (On-Behalf-Of):** Do NOT let the MCP server query with a broad service account that bypasses user ACLs (**Confused Deputy** attack).
3. **Treat tool outputs as untrusted input:** Retrieved emails, PDFs, or web pages can hide **indirect prompt injection** telling the agent to exfiltrate secrets!
4. **Human-in-the-loop (HITL) approvals:** Require explicit user confirmation for irreversible actions (sending external emails, changing prod infra, issuing refunds).
5. **Egress & SSRF blocks:** Put MCP pods behind strict `NetworkPolicy` allowing only explicit internal backends + structured audit logging (without raw PHI!).

## 3. AI Gateway Comparison: Azure APIM vs. LiteLLM vs. Envoy AI Gateway
| Criterion | Azure APIM AI Gateway | LiteLLM Proxy | Envoy AI Gateway |
| :--- | :--- | :--- | :--- |
| **Best Fit** | Azure/HIPAA/Entra enterprises already on APIM | Fast multi-provider abstraction (OpenAI/Bedrock/vLLM) | Kubernetes-native Gateway API + Envoy shops |
| **Strengths** | Managed SLA, Private Link, WAF integration, native `azure-openai-*` policies | Unified OpenAI schema, virtual keys, budgets, fallback routing | Zero-sidecar-hassle K8s CRD alignment, ultra-low proxy overhead |
| **Watch-Out** | Higher tier cost + XML policy learning curve | Self-managed HA Postgres/Redis proxy operations | Newer ecosystem; confirm provider policy parity |

## 4. LLMOps CI/CD Evaluation Gates
Classic unit tests check deterministic outputs (`assert add(2,2) == 4`). LLMs are **probabilistic** — a prompt tweak or model upgrade can quietly break accuracy or leak PII!
- **Golden Eval Dataset:** Version 50–200 sanitized domain test cases in Git.
- **Automated Metrics on Every Prompt/Model PR:** **Groundedness** (did answer stay inside retrieved docs?), **Answer Relevance**, **Latency (TTFT / p95)**, **Token Cost per Query**, and **Prompt-Injection / Safety Block Rate**.
- **Shadow / Canary Rollout:** Route 5% of non-critical traffic or mirror requests to the new model version before promoting to 100%.

```bash
# Quick GPU utilization & VRAM check during load testing on AKS
kubectl exec -n ai-platform <VLLM_POD> -- nvidia-smi \
  --query-gpu=name,utilization.gpu,memory.used,memory.total,temperature.gpu --format=csv
```

## 5. Common Mistakes & Troubleshooting Matrix

| Symptom | Likely Root Cause | Resolution |
| :--- | :--- | :--- |
| `CUDA out of memory` on startup | Model weights + KV cache exceed GPU VRAM (`--max-model-len` too huge) | Lower `--max-model-len`, adjust `--gpu-memory-utilization`, quantize (AWQ), or step up GPU SKU. |
| GPU utilization stuck at 10% during load | Python GIL bottleneck, huge image pull, or naive sequential batching | Switch to **vLLM** continuous batching + async streaming FastAPI clients. |
| Agent leaks internal docs after reading uploaded PDF | **Indirect prompt injection** + overly broad RAG/MCP permissions | Enforce caller-scoped ACL filters, strip hidden instructions, and require HITL on sensitive tools. |
| Model upgrade quietly worsens answers | No golden eval suite gated in CI | Run automated groundedness/regression evals on every model/prompt change before Prod promotion. |

## 6. Practical Self-Check Exercises
1. **VRAM Math Drill:** Can a **13B FP16** model fit comfortably with room for KV cache on a single `24 GB` GPU? Show your quick math and name two realistic fixes.
2. **MCP Threat Model:** An agent has `read_ticket` and `send_webhook` tools. Describe how an attacker could exfiltrate ticket data via **indirect prompt injection** and list two defenses that stop it.
3. **Gateway Pick:** Explain when you would keep **Azure APIM** versus introducing **LiteLLM** in front of multi-cloud models (Foundry + Bedrock + self-hosted vLLM).
4. **Eval Gate Design:** Name 3 non-accuracy metrics you MUST track in an LLMOps dashboard alongside user thumbs-up/down.

## 7. Official References
- vLLM Official Documentation: https://docs.vllm.ai/en/latest/
- Model Context Protocol (MCP) Docs: https://modelcontextprotocol.io/
- OWASP Top 10 for LLM Applications: https://genai.owasp.org/llm-top-10/
- Azure AI Foundry Evaluation Docs: https://learn.microsoft.com/en-us/azure/ai-foundry/
- AKS GPU Node Pools: https://learn.microsoft.com/en-us/azure/aks/gpu-cluster
