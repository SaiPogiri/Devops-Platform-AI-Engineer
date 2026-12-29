# 18.3 — AquaV (Independent AI-Assisted Prototype)

> **Honest Ownership Framing:** AquaV is a **product-ready local-first personal prototype** (next step: connect DB only), NOT a commercial employment project. Code is AI-generated (Google AI Studio). **My role:** concept, bilingual local-first architecture direction, integration choices, GitHub Actions APK pipeline, and physical phone testing.

- **Type:** Product Ready (Local-First) · Next: DB Only · Bilingual (EN/TE) Web PWA + Native Android
- **Live:** https://saipogiri.github.io/vizag-aqua
- **GitHub:** https://github.com/SaiPogiri/Vizag-Aqua
- **APK:** `vizag-aqua.apk` (bundled inside Workbox PWA)

---

## 1. Business Problem
In Visakhapatnam (Vizag), water supply and tanker distribution still rely on phone calls, unclear pricing, and paper gate logs. AquaV provides a bilingual (English / Telugu) Web and Android app for ordering, tanker logs, and rain/weather awareness—working offline on-device today.

## 2. Architecture Diagram

```mermaid
flowchart TB
  Seeds[Shared Offline JSON Seeds<br/>vizag_seed_v2.json · aqua_awareness_v1.json]
  Seeds --> WebDB[Web IndexedDB<br/>16 stores · v1 → v2 migration]
  Seeds --> AndroidDB[Android Room SQLite<br/>10 tables + DataStore + SharedPreferences]

  WebDB --> WebApp[React 19 + TS 7 + Vite 8 + Workbox PWA]
  AndroidDB --> AndroidApp[Kotlin 2.0 + Jetpack Compose + WorkManager]

  WebApp --> Ext[Open-Meteo Weather/ERA5 · Leaflet/OSM]
  GHA[GitHub Actions] --> BuildAPK[Unsigned Kotlin Debug APK]
  BuildAPK --> Bundle[Bundle vizag-aqua.apk in PWA<br/>.apk skipped by SPA fallback]
  Bundle --> GHP[Deploy to GitHub Pages]
```

## 3. Technology Stack
`React 19` · `TypeScript 7` · `Vite 8` · `Tailwind CSS v4` · `Kotlin 2.0` · `Jetpack Compose` · `Room SQLite` · `DataStore` · `WorkManager` · `Leaflet/OSM` · `Recharts` · `Open-Meteo` · `GitHub Actions`

## 4. Key Capabilities & Engineering Notes
1. **Cross-Platform Data Parity:** Identical JSON seed files (`vizag_seed_v2.json`, `aqua_awareness_v1.json`) drive both **Web IndexedDB (16 stores with v1 → v2 schema migration)** and **Android Room SQLite (10 tables)** so both apps behave consistently before attaching a shared remote database.
2. **Real-World Domain Scope:** Rs. 15 20L RO hub self-pickup, B2B bulk quotes, recurring subscriptions (deposit tracker, GST toggle), TDS/quality badges, simulated 4-digit Gate OTP, Apartment Sump & Tanker Mode (sump slider, CSV tanker ledger), Ward Pulse, GVMC fallback (`1800 425 0009`), Open-Meteo weather/ERA5, Leaflet/OSM (Web), and an **offline EN/TE keyword helper (explicitly NOT an LLM)**.
3. **CI/CD & Packaging Trick:** GitHub Actions builds the unsigned Kotlin debug APK (no R8 yet), bundles `vizag-aqua.apk` inside the Workbox PWA (configuring service worker SPA fallback to skip `.apk` files!), and deploys to GitHub Pages.

## 5. Limitations & Honest Next Steps
- **Local-first only:** No multi-device sync backend connected yet (connecting a database is the next planned step).
- **Unsigned debug APK (no R8 yet):** Production Play Store release would require signing keystore management via CI secrets, R8 shrinking/ProGuard rules, and Play App Signing.
- **Keyword helper is deterministic**, not an LLM — intentional for guaranteed offline reliability on low-bandwidth devices.

## 6. Likely Interview Questions
1. **Why skip `.apk` in the Workbox SPA fallback?** Otherwise a PWA service worker intercepts `/vizag-aqua.apk` and serves `index.html` instead of downloading the binary.
2. **How do you handle schema evolution offline in IndexedDB?** Explicit versioned migrations (`v1 → v2`) while preserving existing local user records.
3. **What needs to change before shipping AquaV commercially?** Signed release APK via secure keystore, backend API + DB with tenant auth/RLS, real OTP provider, backups, observability, and rate limiting.
