# Azure API Management (APIM), AI Gateway & Microservices

> **Resume Alignment:** Directly aligned with Wipro US Healthcare (Medicare Advantage / HIPAA) experience configuring **Azure APIM** policies for JWT validation, claims verification, rate limiting, and routing across Spring Boot, React, FastAPI AI agent workloads, and **Azure AI Foundry**, plus **Keycloak / RHBK 26**, **Apache Kafka (KRaft)**, **Redis**, and **Java 8 → Java 21 / Tomcat 10** modernization.
>
> **Companion Executable Policy:** [`apim-ai-gateway-policy.xml`](./apim-ai-gateway-policy.xml)

## 1. Architecture Overview (Mermaid)

```mermaid
flowchart LR
    Client[Client / Clinician App<br/>OAuth2 + PKCE] --> AppGW[App Gateway + WAF v2]
    AppGW --> APIM[Azure APIM AI Gateway<br/>Internal VNet / Private]
    APIM --> JWT{validate-jwt<br/>Entra ID / RHBK 26}
    JWT --> Guard{PII Redaction &<br/>Prompt Screening}
    Guard --> TPM[llm-token-limit &<br/>rate-limit-by-key]
    TPM --> Cache[(Azure Managed Redis<br/>Semantic Cache)]
    Cache -->|Hit| Client
    Cache -->|Miss| Pool[Backend Pool / Circuit Breaker]
    Pool -->|Primary| AIF1[Azure AI Foundry<br/>Region 1 - Private Endpoint]
    Pool -->|429 / 5xx Fallback| AIF2[Azure AI Foundry<br/>Region 2 - Private Endpoint]
    APIM -.-> OTel[App Insights / Log Analytics<br/>llm-emit-token-metric]
```

## 2. Official 2026 APIM AI Gateway Policy Elements

| Legacy / Superseded | Current Recommended Policy | Why It Matters |
| :--- | :--- | :--- |
| `azure-openai-emit-token-metric` | `llm-emit-token-metric` | Generalized multi-provider policy (OpenAI, Anthropic Messages API, Vertex AI) supporting prompt, completion, cached, and reasoning tokens (up to 5 custom dimensions). |
| `azure-openai-token-limit` | `llm-token-limit` | Provider-agnostic TPM/quota enforcement with `estimate-prompt-tokens="true"` to block oversized prompts at the gateway before invoking the model. |
| `azure-openai-semantic-cache-lookup` | `llm-semantic-cache-lookup` / `store` | Uses Azure Managed Redis vector similarity search (`score-threshold`) to return cached completions without paying inference cost. |
| Single static backend URL | APIM Backend Pool + Circuit Breaker / `<retry>` | Routes around HTTP `429 Too Many Requests` or `5xx` throttling using multi-region Azure AI Foundry endpoints. |
| Manual API key header | System-Assigned Managed Identity (`<authentication-managed-identity>`) | Eliminates static LLM keys and supports zero-trust HIPAA architectures. |

## 3. Production Policy Design Walkthrough

1. **Identity & Authorization (`<validate-jwt>`):**
   - Validates tokens issued by **Microsoft Entra ID** (`login.microsoftonline.com/<TENANT_ID>/v2.0`) or **Red Hat Build of Keycloak (RHBK 26)** via OIDC discovery (`<openid-config>`).
   - Enforces required claims (`aud`, `iss`, and `roles` or `scp`) before spending any LLM tokens or touching backend microservices.
   - Propagates only sanitized user/tenant identity headers (`X-User-Object-Id`, `X-Tenant-Id`) downstream.
2. **Inline HIPAA Guardrails (PII Redaction & Prompt-Injection Screening):**
   - Lightweight deterministic regex redaction at APIM (`SSN`, `MRN`, email, phone) prevents accidental ePHI leakage into third-party or shared logs and reduces prompt exposure.
   - Screens known jailbreak/instruction-override markers (`ignore previous instructions`, `reveal system prompt`) and returns HTTP `400 Bad Request` immediately.
   - **Important production caveat:** APIM regex policies are a **first defense-in-depth layer**, not a substitute for dedicated **Azure AI Content Safety** (Prompt Shields + PII Detection) or **Microsoft Presidio** inside FastAPI.
3. **Cost & Abuse Control (`<rate-limit-by-key>` + `<llm-token-limit>`):**
   - Protects both backend compute (RPS per caller) and inference budget (Tokens Per Minute per subscription/tenant).
   - Exposes `remainingTokens` variable as response header `x-ratelimit-remaining-tokens` for well-behaved clients.
4. **Semantic Caching (`<llm-semantic-cache-lookup>` / `<llm-semantic-cache-store>`):**
   - **HIPAA caution:** Always include `<vary-by>` scoped by tenant/user authorization context **or disable caching entirely for PHI-bearing endpoints** so one clinician/member never receives a cached response generated from another patient's record! Use semantic caching primarily for non-PHI policy Q&A, benefit guides, and public knowledge bases.
5. **Multi-Region Fallback on `429` / `5xx`:**
   - Primary backend routes via Managed Identity over Private Endpoint.
   - `<backend>` uses `<retry>` for transient `429`/`502`/`503`/`504` responses, switching `backend-id` to the secondary Azure AI Foundry region when retry count >= 1 (or using an APIM **Backend Pool** with circuit breaker rules for automatic health-aware failover).
6. **Observability (`<llm-emit-token-metric>`):**
   - Emits prompt/completion/total token metrics to Application Insights / Log Analytics with custom dimensions (`client_app`, `tenant_id`, `model`, `region`, `cache_status` — max 5 dimensions per Azure Monitor limit).
   - Never log raw prompt bodies or completion text for HIPAA workloads; set diagnostic sampling payload bytes to `0`.

## 4. Microservices Modernization Quick Reference

| Topic | Legacy Pattern | Modern Production Pattern (2026) |
| :--- | :--- | :--- |
| **Java Runtime** | Java 8 + Tomcat 9 (`javax.*`) | Java 21 LTS (virtual threads, ZGC/G1 tuning) + Tomcat 10+ (`jakarta.*`) |
| **Apache Kafka** | ZooKeeper ensemble coordination | **KRaft mode** (Raft metadata quorum; ZooKeeper removed in Kafka 4.0) |
| **Keycloak / IAM** | WildFly-based Keycloak v14 | Quarkus-based **Red Hat Build of Keycloak (RHBK 26)** |
| **Caching** | On-prem standalone Redis | **Azure Managed Redis / Azure Cache for Redis** (Private Endpoint, TLS 1.2+, HA zone redundancy) |
| **Inter-service retries** | Tight infinite retry loops (retry storms) | Exponential backoff + jitter + circuit breaker + idempotency keys |

## 5. High-Signal Interview Questions

1. **Q:** Why use `llm-token-limit` instead of standard `rate-limit-by-key` for GenAI APIs?
   - **A:** One request can contain 50 tokens or 50,000 tokens. Request-count limits fail to protect LLM TPM quotas and budgets; `llm-token-limit` enforces token budgets and pre-estimates prompt tokens before invoking the backend.
2. **Q:** When is semantic caching **unsafe** in a US Healthcare (HIPAA) platform?
   - **A:** Whenever prompts or completions contain patient-specific PHI. Two different patients asking semantically similar questions must never share cached answers. Restrict semantic caching to non-PHI reference content and scope `<vary-by>` tightly by role/tenant.
3. **Q:** How do you prevent retry storms during an Azure AI Foundry `429` throttle event?
   - **A:** Honor `Retry-After` headers, cap retry attempts (`count="2"`), use APIM Backend Pool circuit breakers across two regions, and shed non-critical traffic early at the gateway with `llm-token-limit`.
4. **Q:** What breaks most often during a Java 8 → Java 21 + Tomcat 9 → Tomcat 10 migration?
   - **A:** `javax.*` → `jakarta.*` namespace refactoring, removed/restricted JVM flags, reflective access module encapsulation (`--add-opens`), and incompatible third-party libraries (flagged via Black Duck/Maven dependency checks).

## 6. Official References
- Azure APIM AI Gateway Overview: https://learn.microsoft.com/en-us/azure/api-management/genai-gateway-capabilities
- `llm-token-limit` Policy: https://learn.microsoft.com/en-us/azure/api-management/llm-token-limit-policy
- `llm-semantic-cache-lookup` Policy: https://learn.microsoft.com/en-us/azure/api-management/llm-semantic-cache-lookup-policy
- `llm-emit-token-metric` Policy: https://learn.microsoft.com/en-us/azure/api-management/llm-emit-token-metric-policy
- Azure APIM Backends & Circuit Breakers: https://learn.microsoft.com/en-us/azure/api-management/backends
- Apache Kafka KRaft Docs: https://kafka.apache.org/documentation/
