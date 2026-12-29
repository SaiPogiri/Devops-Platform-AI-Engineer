# 18.1 — Spotin (Independent AI-Assisted Prototype)

> **Honest Ownership Framing:** Spotin is an **open-source personal prototype**, NOT a commercial employment project. Application code was written by AI tools (Google AI Studio / Copilot / GenAI). **My role:** problem definition, product & integration choices, DevOps/CI-CD workflows, security headers/basics, free-tier hosting design, and physical phone testing.

- **Type:** Open-Source · Web PWA + Native Android
- **Live:** https://spotin.spotinmyapps.workers.dev
- **GitHub:** https://github.com/SaiPogiri/spotin

---

## 1. Business Problem
Checking OTT releases, live sports matches, anime schedules, and nearby events in India usually means bouncing across five separate apps. Spotin consolidates them into a single free-tier Web and Android app backed by Appwrite TablesDB.

## 2. Architecture Diagram

```mermaid
flowchart TB
  User[Web PWA / Native Kotlin Android App] --> CF[Cloudflare Worker<br/>web/src/worker.ts]
  CF --> Static[Static Web Assets]
  CF --> API["/api/* Routes<br/>Rate Limits + Security Headers/CSP"]
  API --> AI[Cloudflare Workers AI Helper<br/>+ Offline Fallback]
  API --> DB[Appwrite TablesDB]

  GHA[7 Pinned GitHub Actions Workflows] --> CI[ci.yml: 12 node:test tests / 5 suites]
  GHA --> Deploy[Worker Deploy + Smoke Test]
  GHA --> APK[R8-Shrunk Android APK Release]
  GHA --> Sync[2-Hour Feed Sync + DB Cleanup]
  GHA --> Schema[Appwrite Schema / Permission Sync]
```

## 3. Technology Stack
`React 19` · `TypeScript` · `Vite 8` · `Kotlin 2.0` · `Jetpack Compose` · `Cloudflare Workers AI` · `Appwrite TablesDB` · `Leaflet` · `GitHub Actions`

## 4. What Shows Strong DevOps / Engineering Thinking
1. **CI/CD Discipline:** 7 pinned GitHub Actions workflows — PR checks (`ci.yml`, 12 passing `node:test` tests across 5 suites), Worker deploys, R8 Android APK releases, 2-hour scheduled feed sync with DB cleanup, Appwrite schema/permission sync, and a post-deploy smoke test. Dependabot deliberately turned off to prevent noisy PR churn on a solo prototype.
2. **Edge Architecture:** Unified static assets and `/api/*` into a single Cloudflare Worker (`web/src/worker.ts`), avoiding separate CORS-heavy origins, with rate limiting and an offline fallback when AI quotas fail.
3. **Android & App Security:** R8 code shrinking, Android Keystore AES-256-GCM token encryption, HTTPS App Links, strict CSP & security headers on every response, public-only client keys.
4. **Operational Reliability:** IST timezone handling for feeds, startup caching, and automatic HTTP retries when upstream public feeds hiccup.

## 5. Limitations & Honest Future Improvements
- Free-tier quotas limit burst traffic and scheduled sync frequency.
- Smoke test suite and unit tests are modest (12 tests) compared to a commercial platform; adding Playwright E2E and contract tests would strengthen reliability.
- Centralized OpenTelemetry tracing and alerting are not justified at zero-user prototype scale, though easy to describe in interviews.

## 6. Likely Interview Questions
1. **Why pin GitHub Actions workflow versions (SHA vs tag)?** Supply-chain protection against compromised upstream action tags.
2. **Why unify static assets and `/api/*` in a single Cloudflare Worker?** Simpler deploys, same-origin CSP without complex CORS, lower latency, and unified header enforcement.
3. **How do you keep secrets safe in a PWA + Android app?** Public-only keys on clients; server secrets only inside Worker env/secrets; Keystore AES-256-GCM for sensitive on-device tokens.
4. **What breaks if the upstream public feeds go down?** Auto-retries with bounded attempts + cached startup data + graceful fallback so the app remains usable instead of crashing.
