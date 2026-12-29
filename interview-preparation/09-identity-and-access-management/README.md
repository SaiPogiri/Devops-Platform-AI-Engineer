# Identity & Access Management (IAM), OAuth2, OIDC, Entra ID & Keycloak / RHBK 26

> **Level 4 · Prerequisites:** Level 1.2 (HTTP/TLS) · **Estimated Time:** 32 minutes

## Learning Objectives
1. Clearly distinguish **Authentication (AuthN)** vs. **Authorization (AuthZ)**.
2. Walk through **OAuth 2.0 Authorization Code + PKCE** and **OpenID Connect (OIDC)** step by step.
3. Inspect **JWT claims** safely and explain **Microsoft Entra Workload Identity** & **Keycloak / RHBK 26**.
4. Debug `401 Unauthorized`, `403 Forbidden`, `invalid_grant`, `aud` mismatch, and clock-skew token failures.

## 1. Plain-English Analogy: Airport Security
- **Authentication (AuthN):** Showing your passport — proving **who you are** (failure = `401 Unauthorized`).
- **Authorization (AuthZ):** Checking your boarding pass — proving **which gate/seat you can enter** (failure = `403 Forbidden`).

| Protocol | Primary Job | Format | Common Cloud / Enterprise Use |
| :--- | :--- | :--- | :--- |
| **OAuth 2.0** | Delegated **Authorization** (scopes/permissions) | Bearer Access Token (often JWT) | API access, SPAs, mobile apps, machine-to-machine |
| **OIDC (OpenID Connect)** | **Authentication** layer built on top of OAuth 2.0 | ID Token (JWT) + `/userinfo` | SSO login via Entra ID, Keycloak/RHBK 26, Okta |
| **SAML 2.0** | Legacy enterprise SSO | Signed XML assertions | Older HR/ERP/corporate SaaS portals |
| **Workload Identity (OIDC Federation)** | Passwordless machine/CI-to-cloud AuthN | Short-lived projected JWT exchanged for cloud token | GitHub Actions → Azure/AWS/GCP, AKS Pods → Key Vault |

## 2. OAuth 2.0 + OIDC Authorization Code Flow (with PKCE)
```mermaid
sequenceDiagram
    participant U as User / SPA / Mobile
    participant IdP as Entra ID / RHBK 26
    participant API as APIM + Backend API

    U->>IdP: 1. Redirect to /authorize + code_challenge (PKCE)
    IdP-->>U: 2. User logs in (SSO + MFA) → returns authorization code
    U->>IdP: 3. Exchange code + code_verifier at /token
    IdP-->>U: 4. Returns ID Token + Access Token (JWT)
    U->>API: 5. HTTPS request with Authorization: Bearer <JWT>
    API->>IdP: 6. Fetches JWKS public keys (cached) to verify signature
    API-->>U: 7. Validates iss, aud, exp, roles → 200 OK
```

**Why PKCE Is Mandatory for SPAs & Mobile Apps:**
Even if an attacker intercepts the authorization `code` in a redirect URL, they cannot exchange it at `/token` without the original secret `code_verifier` generated in memory by the legitimate client.

## 3. Anatomy of a JWT (Never Put Secrets Inside!)
A JWT has three Base64URL-encoded parts separated by dots: **`header.payload.signature`**.
- **Header:** Algorithm (`RS256`) + Key ID (`kid`).
- **Payload (Claims):** `iss` (issuer), `aud` (intended API audience), `sub` (subject/user), `exp` (expiration), `roles` / `scp` (permissions). **Anyone can Base64-decode a JWT payload — never store passwords or raw PHI inside it!**
- **Signature:** Cryptographic proof signed by the IdP's private key. APIM/APIs verify it using the IdP's public **JWKS** endpoint.

```bash
# Safely decode a JWT header and payload locally (never paste prod tokens into public websites!)
TOKEN="<JWT_HERE>"
python3 - "$TOKEN" <<'EOF'
import base64, json, sys
header, payload, _ = sys.argv[1].split(".")
for name, part in (("HEADER", header), ("PAYLOAD", payload)):
    padded = part + "=" * (-len(part) % 4)
    print(f"=== {name} ===")
    print(json.dumps(json.loads(base64.urlsafe_b64decode(padded)), indent=2))
EOF
```

```json
{
  "iss": "https://login.microsoftonline.com/<tenant-id>/v2.0",
  "aud": "api://claims-service-prod",
  "sub": "8d3e4f1a-...",
  "roles": ["Claims.Read"],
  "iat": 1735460000,
  "exp": 1735463600
}
```

## 4. Entra ID vs. Keycloak / Red Hat Build of Keycloak (RHBK 26)
- **Microsoft Entra ID:** Managed cloud IdP for Azure RBAC, SSO, Conditional Access, MFA, and **Workload Identity** (passwordless OIDC federation for GitHub Actions & AKS pods — replacing retired `aad-pod-identity` and static client secrets!).
- **Keycloak / RHBK 26:** Self-hosted Quarkus-based OIDC/OAuth2/SAML identity provider ideal for multi-tenant customer/partner portals (replaces legacy WildFly Keycloak v14).

**Quick AKS Workload Identity Check:**
```bash
# Verify the AKS ServiceAccount annotation, pod label, and projected OIDC token volume
kubectl get sa <SA_NAME> -n <NS> -o jsonpath='{.metadata.annotations}'
kubectl get pod <POD_NAME> -n <NS> -o jsonpath='{.spec.volumes[*].projected}'
```
Three exact fields must match on the Entra ID Federated Identity Credential:
1. **`issuer`** — AKS cluster OIDC issuer URL (exact trailing slash match!).
2. **`subject`** — `system:serviceaccount:<namespace>:<service-account-name>`.
3. **`audience`** — `api://AzureADTokenExchange`.

## 5. Production Security Rules, Mistakes & Troubleshooting

- **Always validate `iss`, `aud`, `exp`, and signature** — skipping `aud` lets a token meant for App A access App B!
- **Reject `alg: none`** in JWT libraries.
- Use **short-lived access tokens** (5–60 min) + refresh token rotation.
- Prefer **RBAC groups** (`entra-group-sre`) over assigning permissions to individual user accounts.

| Symptom | Likely Root Cause | Diagnostic / Fix |
| :--- | :--- | :--- |
| `401 Unauthorized` — `invalid audience` | API expects `api://claims-api`, client requested Graph or wrong scope | Decode `aud` claim locally; fix scope / API app registration. |
| `401` right after IdP key rotation | API cached stale JWKS keys without matching `kid` | Ensure JWT middleware refreshes JWKS automatically when an unknown `kid` arrives. |
| `401` — `token expired` / `nbf` error on fresh token | Node/container clock skew (> 2–5 min) | Check NTP (`timedatectl status`) on hosts; keep small clock-skew leeway (30–60s). |
| `403 Forbidden` despite valid JWT | AuthN succeeded, missing `roles` or `scp` claim | Verify user/group assignment in Entra ID / RHBK realm role mappings. |
| Workload Identity `AADSTS70021` error | Federated credential mismatch | Compare AKS `issuer`, `subject`, and `audience` character-for-character. |

## 6. Practical Self-Check Exercises
1. **Local JWT Decode:** Generate a harmless sample JWT (or take a test dev token) and decode it using the offline Python snippet above. Confirm which fields prove *who* issued it, *who* it is for, and *when* it expires.
2. **401 vs 403 Drill:** A service calls Azure APIM with a valid token issued for `api://billing`, but APIM protects `api://claims`. Which HTTP code should return (`401` or `403`), and why must APIM never accept tokens without checking `aud`?
3. **Workload Identity Debug:** Write down the exact `subject` string required for a federated credential used by ServiceAccount `payments-sa` in namespace `prod-payments`.
4. **RHBK / Entra Trade-Off:** Why might a healthcare enterprise use **Entra ID** for employees while running **RHBK 26 / Keycloak** for external partner portals?

## 7. Official References
- Microsoft Entra ID Docs: https://learn.microsoft.com/en-us/entra/identity/
- Azure AKS Workload Identity Overview: https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview
- Red Hat Build of Keycloak Docs: https://docs.redhat.com/en/documentation/red_hat_build_of_keycloak/
- OAuth 2.0 / OIDC Overview (OWASP Cheat Sheets): https://cheatsheetseries.owasp.org/
- RFC 7636 — Proof Key for Code Exchange (PKCE): https://datatracker.ietf.org/doc/html/rfc7636
