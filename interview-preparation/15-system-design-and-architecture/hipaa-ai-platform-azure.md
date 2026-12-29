# System Design: HIPAA-Compliant AI Platform on Microsoft Azure

> **Interview Target:** Senior / Staff / Architect system design round — defending security boundaries, compliance (BAA, zero training, abuse-monitoring nuance), RAG data isolation, DR, observability, and FinOps.

## 1. Architecture Diagram

```mermaid
flowchart TB
    User[Clinician / Internal User] --> Entra[Entra ID / RHBK 26<br/>OAuth2 + PKCE + MFA]
    User --> WAF[App Gateway + WAF v2]
    WAF --> APIM[Azure APIM AI Gateway<br/>Internal VNet]

    subgraph VNet[Spoke VNet - Zero Public Endpoints]
        APIM --> AKS[Private AKS<br/>FastAPI Agent + Microservices<br/>Workload Identity + Kyverno]
        AKS --> GPU[Tainted GPU Node Pool<br/>Scale-to-Zero / Model Testing]
        AKS --> Redis[(Azure Managed Redis<br/>Non-PHI Cache / State)]
        AKS --> Search[(Azure AI Search<br/>Private Endpoint + RBAC)]
        AKS --> KV[(Azure Key Vault<br/>CMK + Private Endpoint)]
        APIM --> AIF1[Azure AI Foundry<br/>Primary Region - Private Endpoint]
    end

    AIF1 -.->|429 / Regional Failover| AIF2[Azure AI Foundry<br/>Secondary Region - Private Endpoint]
    AKS --> Mon[Azure Monitor + Log Analytics<br/>App Insights - ZERO PHI Payloads]
    Def[Microsoft Defender for Containers & Cloud] --- AKS
```

## 2. HIPAA & Zero-Trust Control Matrix

| Control Area | Implementation | Critical Interview Nuance |
| :--- | :--- | :--- |
| **Legal / BAA** | Microsoft Product Terms automatically extend the **HIPAA BAA** to eligible customers under EA/CSP agreements. | Verify **every** individual service (AI Foundry, AI Search, Redis, Storage) is listed on Microsoft's HIPAA-eligible services scope! |
| **Data Residency & Training** | Prompts, completions, and fine-tuned weights are **not used to train** foundation base models and stay within configured regions. | Explicitly verify **Abuse Monitoring** status: default Azure OpenAI abuse monitoring may involve human review on flagged prompts; request modified/disabled abuse monitoring for strict PHI workloads. |
| **Network Isolation** | `public_network_access_enabled = false` on AI Foundry, AI Search, Key Vault, ACR, and Redis; all traffic via Private Endpoints + Private DNS Zones. | Traffic stays on the Microsoft backbone — eliminates public internet transmission exposure. |
| **Encryption** | TLS 1.2+/1.3 in transit; Customer-Managed Keys (**CMK**) in Azure Key Vault / Managed HSM at rest. | Separate key-management RBAC from app/data-science teams. |
| **Identity** | Managed Identities & Entra Workload Identity everywhere; zero API keys or connection strings in Git/Env. | Enforce JWT `aud`/`iss`/`roles` at APIM and least-privilege Azure RBAC on AI Search document indexes. |
| **Logging & Audit** | Immutable Log Analytics retention (verify org policy, often 365+ days/multi-year archival). | **Redact PHI from logs and traces** — track token counts (`llm-emit-token-metric`), latency, status codes, and correlation IDs, **never** raw prompt/completion payloads. |
| **Supply Chain & Runtime** | Trivy + SBOM + Cosign + Kyverno on AKS + Microsoft Defender for Containers sensor. | Blocks unsigned images and detects anomalous runtime behavior (shells, crypto miners, drift). |

## 3. Trade-Offs & FinOps Talking Points
- **Managed AI Foundry vs. Self-Hosted GPU AKS:** Start with Azure AI Foundry (serverless/PTU) for frontier models to avoid paying idle GPU node hours; reserve tainted GPU node pools (`min_count = 0`) for specialized open-weight model evaluation, custom fine-tuning, or strict air-gapped latency needs.
- **Semantic Caching Caution:** Never cache patient-specific ePHI answers across users; restrict Redis semantic caching to non-PHI policy/benefit reference queries.
- **Disaster Recovery:** Pair multi-region APIM backend failover (`primary → secondary`) with Terraform-managed secondary region AKS + replicated ACR + geo-redundant backup policies.

## 4. Official References
- Azure AI Foundry Documentation: https://learn.microsoft.com/en-us/azure/ai-foundry/
- Microsoft HIPAA Overview: https://www.hhs.gov/hipaa/for-professionals/security/index.html
- Azure Well-Architected Framework: https://learn.microsoft.com/en-us/azure/well-architected/
