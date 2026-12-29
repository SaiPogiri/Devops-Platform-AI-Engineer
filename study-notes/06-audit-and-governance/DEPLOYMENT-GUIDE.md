# GitHub Pages Deployment Guide

This learning portal is **100% static** — zero paid backend, zero server-side rendering, zero API keys. It builds dynamically from your repository's Markdown files and deploys automatically via GitHub Actions.

---

## 1. Repository Settings (One-Time Setup)
1. Open your GitHub repository → **Settings** → **Pages**.
2. Under **Build and deployment** → **Source**, select **GitHub Actions**.
3. Ensure your default branch is named `main`.
4. Confirm workflow permissions under **Settings → Actions → General** allow reading contents and deploying Pages (the workflow itself declares least-privilege `contents: read`, `pages: write`, `id-token: write`).

---

## 2. How Automatic Deployment Works
Workflow file: [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml)

Every push to `main` (or manual trigger via **Actions → Run workflow**) runs:
1. `npm ci`
2. `npm run index:content` — scans `00-REPOSITORY-AUDIT.md`, `CONTENT-STATUS.md`, `SOURCE-INDEX.md`, `QUALITY-STANDARD.md`, and every `interview-preparation/**/*.md` file, writing `public/content/manifest.json`, `public/content/search-index.json`, and copied `.md` files.
3. `npm run lint` — strict TypeScript check (`tsc --noEmit`).
4. `npm run build` — builds with `VITE_BASE_PATH="/<repo-name>/"` so assets, routes, service worker scope, and Markdown fetches work cleanly on GitHub Pages project URLs (`https://<user>.github.io/<repo-name>/`).
5. Verifies `dist/index.html`, `dist/content/manifest.json`, `dist/content/search-index.json`, `dist/manifest.webmanifest`, and PWA icons exist.
6. Deploys via official `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, and `actions/deploy-pages@v4`.

---

## 3. Testing the GitHub Pages Subpath Locally
```bash
VITE_BASE_PATH="/Devops-Platform-AI-Engineer/" npm run build
npx vite preview --port 4173 --base /Devops-Platform-AI-Engineer/
```
Visit `http://localhost:4173/Devops-Platform-AI-Engineer/#/dashboard` and refresh directly on any route (e.g., `#/practice`, `#/labs`, `#/learn/...`) — **hash routing prevents GitHub Pages 404s**.

---

## 4. Adding New Markdown Notes
1. Add or edit any `.md` file inside `interview-preparation/<module>/`.
2. Commit and push to `main`.
3. No frontend code edits are required — `scripts/generate-content-index.mjs` automatically updates the module catalog, word count, TOC, official links, and global search index during the build.

---

## 5. PWA & Android Home Screen Installation
- Open the deployed HTTPS GitHub Pages URL in Chrome on Android.
- Tap the in-app **Install App** button (header or Settings) or Chrome menu → **Add to Home screen / Install app**.
- On iOS Safari: tap **Share → Add to Home Screen** (guided modal included).
- Visited Markdown notes and search indexes are cached automatically by Workbox (`StaleWhileRevalidate`) and cleaned up on new deployments (`cleanupOutdatedCaches: true`).
