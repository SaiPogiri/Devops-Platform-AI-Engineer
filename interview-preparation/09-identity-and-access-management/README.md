# Identity & Access Management (IAM), OAuth2, OIDC, Entra ID & Keycloak / RHBK 26

> **Level 4 · Prerequisites:** Level 1.2 (HTTP/TLS) · **Estimated Time:** 22 minutes

## Learning Objectives
1. Clearly distinguish **Authentication (AuthN)** vs. **Authorization (AuthZ)**.
2. Walk through **OAuth 2.0 Authorization Code + PKCE** and **OpenID Connect (OIDC)** step by step.
3. Inspect **JWT claims** safely and explain **Microsoft Entra Workload Identity** & **Keycloak / RHBK 26**.

## 1. Plain-English Analogy: Airport Security
- **Authentication (AuthN):** Showing your passport — proving **who you are** (failure = `401 Unauthorized`).
- **Authorization (AuthZ):** Checking your boarding pass — proving **which gate/seat you can enter** (failure = `403 Forbidden`).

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

## 3. Anatomy of a JWT (Never Put Secrets Inside!)
A JWT has three Base64URL-encoded parts separated by dots: **`header.payload.signature`**.
- **Header:** Algorithm (`RS256`) + Key ID (`kid`).
- **Payload (Claims):** `iss` (issuer), `aud` (intended API audience), `sub` (subject/user), `exp` (expiration), `roles` / `scp` (permissions). **Anyone can Base64-decode a JWT payload — never store passwords or raw PHI inside it!**
- **Signature:** Cryptographic proof signed by the IdP's private key. APIM/APIs verify it using the IdP's public **JWKS** endpoint.

## 4. Entra ID vs. Keycloak / Red Hat Build of Keycloak (RHBK 26)
- **Microsoft Entra ID:** Managed cloud IdP for Azure RBAC, SSO, Conditional Access, MFA, and **Workload Identity** (passwordless OIDC federation for GitHub Actions & AKS pods — replacing retired `aad-pod-identity` and static client secrets!).
- **Keycloak / RHBK 26:** Self-hosted Quarkus-based OIDC/OAuth2/SAML identity provider ideal for multi-tenant customer/partner portals (replaces legacy WildFly Keycloak v14).

## 5. Production Security Rules & Common Mistakes
- **Always validate `iss`, `aud`, `exp`, and signature** — skipping `aud` lets a token meant for App A access App B!
- **Reject `alg: none`** in JWT libraries.
- Use **short-lived access tokens** (5–60 min) + refresh token rotation.
- Prefer **RBAC groups** (`entra-group-sre`) over assigning permissions to individual user accounts.

## Official References
- Microsoft Entra ID Docs: https://learn.microsoft.com/en-us/entra/identity/
- Red Hat Build of Keycloak Docs: https://docs.redhat.com/en/documentation/red_hat_build_of_keycloak/
- OAuth 2.0 / OIDC Overview (OWASP): https://cheatsheetseries.owasp.org/
