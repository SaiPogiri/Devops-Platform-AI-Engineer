# 18.2 — Vochr (Independent AI-Assisted Prototype)

> **Honest Ownership Framing:** Vochr is a **live personal prototype** (private repo, available on request), NOT a commercial employment project. Application code was AI-generated. **My role:** product idea, integration & privacy architecture choices, free-tier hosting, cron keepalive setup, CI/CD, and testing oversight.

- **Type:** Live Prototype · Web SSR + Android Capacitor (Private Repo)
- **Live:** https://vochr-coupon-corner.vercel.app

---

## 1. Business Problem
Gift cards, subscriptions, trials, and local flash deals expire unnoticed across fragmented apps. Vochr tracks expiring gift cards, trials, and nearby Flash Drops (using demo data across 36+ Vizag areas and 15 cities) on free-tier infrastructure.

## 2. Architecture Diagram

```mermaid
flowchart TB
  User[Web Browser / Capacitor Android] --> Vercel[Vercel Hobby SSR<br/>TanStack Start + React 19]
  Vercel --> Auth[Turnstile / Honeypots / Audit Logs]
  Vercel --> DB[Supabase PostgreSQL + RLS<br/>Drizzle ORM]
  Cron[Vercel Daily /api/keepalive Cron] --> DB

  Vercel --> Buddy[Vochr Buddy AI Helper<br/>5s timeout · 20 req/min · 3m cache]
  Buddy --> G1[Groq]
  G1 -. fallback .-> G2[Cloudflare Workers AI]
  G2 -. fallback .-> G3[OpenRouter]
  G3 -. fallback .-> G4[Simple Offline Fallback]

  GHA[GitHub Actions] --> APK[Android APK Build]
  GHA --> Test[49/49 Vitest Tests]
```

## 3. Technology Stack
`TanStack Start` · `React 19` · `TypeScript` · `Tailwind CSS v4` · `Supabase (PostgreSQL + RLS)` · `Drizzle ORM` · `Cloudflare Turnstile` · `OpenStreetMap / OSRM` · `Capacitor Android` · `Vercel Cron` · `GitHub Actions` · `Vitest`

## 4. What Shows Strong Platform / Security / AI Engineering Thinking
1. **Resilient Multi-Provider AI Fallback Chain (Vochr Buddy):** Reads live DB rows before answering, then cascades `Groq → Cloudflare Workers AI → OpenRouter → offline fallback` with a **5s timeout**, **20 req/min rate limit**, and **3-minute cache**. This directly mirrors production LLM gateway resilience patterns.
2. **Privacy-by-Design (DPDP Act 2023 Alignment):**
   - Stores secret coupon codes in a dedicated isolated table.
   - Matches bank cards by **issuer tag only** (never stores card numbers or PINs).
   - Optional Turnstile bot protection, honeypots, audit logs, 30s rotating QR passes, and non-cash Coins ledger.
3. **Database Security & Free-Tier Reliability:** Uses Supabase PostgreSQL **Row-Level Security (RLS)** so authorization is enforced at the database layer; daily `/api/keepalive` Vercel cron prevents free-tier DB hibernation.
4. **Testing & Build Hygiene:** 49/49 passing Vitest tests + GitHub Actions Android APK workflow.

## 5. Limitations & Honest Future Improvements
- Runs on free-tier limits (Vercel Hobby, free Supabase, free LLM tiers).
- Demo seed data only across 36+ Vizag areas and 15 cities — no real merchant payment integrations.
- Next production steps would include formal secret rotation, real observability (OpenTelemetry), load testing, and dedicated legal/DPDP audit.

## 6. Likely Interview Questions
1. **Why cascade 3 LLM providers plus an offline fallback?** Free-tier rate limits and provider outages happen; graceful degradation with timeout + cache prevents hanging UI and broken UX.
2. **Why enforce RLS in PostgreSQL instead of trusting application code alone?** Defense in depth—even if an API route forgets a filter, database policy prevents cross-tenant data leakage.
3. **Why separate secret coupon codes into their own table?** Minimizes accidental exposure in list queries, logs, or over-fetched payloads.
4. **What's the trade-off of a daily keepalive cron on free-tier Postgres?** Solves idle-pause reliably for a prototype; in production you'd simply run an always-on managed tier with automated backups and PITR.
