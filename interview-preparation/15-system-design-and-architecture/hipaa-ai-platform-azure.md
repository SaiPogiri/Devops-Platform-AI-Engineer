# System Design: HIPAA-Compliant AI Platform on Microsoft Azure

> **Level 5–6 — Senior / Staff / Architect · Prerequisites:** AKS, APIM, IAM, DevSecOps, AI Foundry · **Estimated Time:** 40 minutes
>
> **Interview Target:** Senior / Staff / Architect system design round — defending security boundaries, compliance (BAA, zero training, abuse-monitoring nuance), RAG data isolation, DR, observability, and FinOps.

## Learning Objectives
1. Draw and narrate an end-to-end **zero-public-endpoint HIPAA AI platform** on Azure from browser to LLM and back.
2. Address real compliance traps (**BAA service scope, zero-training guarantees, modified abuse monitoring, PHI-safe logging, semantic caching risk**).
3. Compare **Managed AI Foundry vs. Self-Hosted GPU AKS** across latency, compliance, cost, and ops overhead.
4. Design **429/regional failover**, **document-level RAG ACLs**, **token FinOps**, and **runtime security gates**.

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

## 3. Sample APIM AI Gateway Policy Pattern (TPM Limit + Token Telemetry)
```xml
<policies>
  <inbound>
    <base />
    <!-- 1. Enforce Entra ID / RHBK JWT before touching LLM quota -->
    <validate-jwt header-name="Authorization" failed-validation-httpcode="401">
      <openid-config url="https://login.microsoftonline.com/{{tenant-id}}/v2.0/.well-known/openid-configuration" />
      <audiences><audience>api://ai-gateway</audience></audiences>
    </validate-jwt>
    <!-- 2. Per-subscription TPM cap prevents runaway agents draining quota -->
    <azure-openai-token-limit counter-key="@(context.Subscription.Id)"
      tokens-per-minute="20000" estimate-prompt-tokens="true" remaining-tokens-header-name="x-tokens-remaining" />
    <!-- 3. Emit safe token counts ONLY (never log raw prompt/completion PHI!) -->
    <azure-openai-emit-token-metric namespace="ai-gateway">
      <dimension name="App" value="@(context.Subscription.Name)" />
    </azure-openai-emit-token-metric>
  </inbound>
  <backend><forward-request timeout="60" /></backend>
  <outbound><base /></outbound>
  <on-error><base /></on-error>
</policies>
```

## 4. Trade-Offs, Failure Modes & FinOps Talking Points
- **Managed AI Foundry vs. Self-Hosted GPU AKS:** Start with Azure AI Foundry (serverless/PTU) for frontier models to avoid paying idle GPU node hours; reserve tainted GPU node pools (`min_count = 0`) for specialized open-weight model evaluation, custom fine-tuning, or strict air-gapped latency needs.
- **Semantic Caching Caution:** Never cache patient-specific ePHI answers across users; restrict Redis semantic caching to non-PHI policy/benefit reference queries.
- **Disaster Recovery:** Pair multi-region APIM backend failover (`primary → secondary`) with Terraform-managed secondary region AKS + replicated ACR + geo-redundant backup policies.

| Failure Scenario | Blast Radius | Built-In Mitigation |
| :--- | :--- | :--- |
| Primary Azure OpenAI / Foundry hits `429` TPM throttle | Slow/failing clinician answers | APIM circuit breaker + exponential retry fails over to secondary region endpoint. |
| RAG index returns another department's PHI | Critical HIPAA breach | Mandatory metadata ACL filter derived from verified JWT claims on every AI Search query. |
| Developer logs `request.body` during FastAPI exception | PHI spilled into Log Analytics | Structured allow-list logging + CI secret/PII scanner + scrubber middleware. |
| Runaway agent enters infinite tool-call loop | Huge token bill + API saturation | Hard `max_steps`, per-app TPM cap in APIM, and budget alerts on emitted token metrics. |

## 5. Practical Self-Check Exercises (Whiteboard Interview Prep)
1. **3-Minute Architecture Walkthrough:** Draw the request path from a clinician browser to Azure AI Foundry **without naming any public internet hop to PaaS services**. Call out where AuthN, TPM throttling, and Private DNS occur.
2. **Abuse-Monitoring Follow-Up:** An interviewer asks, *"Microsoft signs a BAA, so is default Azure OpenAI automatically safe for raw member SSNs and notes?"* Answer cleanly mentioning **eligible-service scope, abuse monitoring opt-out review, and PHI redaction in logs/caches**.
3. **Failover Test Design:** How would you prove in staging that APIM really fails over from Primary AI Foundry to Secondary when the primary returns `429`?
4. **FinOps Trade-Off:** Compare paying **24×7 dedicated GPU nodes** on AKS vs. **pay-per-token Foundry + `min_count=0` GPU testing pool** for a team running 20k queries/day.

## 6. Official References
- Azure AI Foundry Documentation: https://learn.microsoft.com/en-us/azure/ai-foundry/
- Azure OpenAI Data, Privacy & Security (Abuse Monitoring): https://learn.microsoft.com/en-us/azure/ai-services/openai/concepts/data-privacy
- Azure APIM GenAI Gateway Policies: https://learn.microsoft.com/en-us/azure/api-management/genai-gateway-capabilities
- HHS HIPAA Security Rule Overview: https://www.hhs.gov/hipaa/for-professionals/security/index.html
- Azure Well-Architected Framework: https://learn.microsoft.com/en-us/azure/well-architected/
