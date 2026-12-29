# UI/UX Redesign Plan — Learning University

## 1. Design Direction
- **Identity:** *Cloud & DevOps Learning University* — calm, structured, editorial technical education platform (inspired by developer docs & interactive academy patterns, dark default + crisp high-contrast light mode).
- **Anti-Clutter Rules:** Zero fake stats, zero excessive decorative cards, crisp reading width (`max-w-none` inside `xl:col-span-9` course canvas), clear visual hierarchy, minimum 40px mobile tap targets, zero horizontal overflow at 360px.

## 2. Main Navigation (12 Clear Destinations)
1. **Home** — Hero statement (*"Learn DevOps and Cloud Engineering from Zero to Expert"*), *Start from Zero* CTA, *Explore Advanced Topics* CTA, Level 0–6 roadmap overview, featured courses, career paths, real progress strip, recommended next lesson.
2. **Start Learning** — Interactive audience selector: *Complete Beginner (Level 0)*, *Junior / Career Switcher (Level 1–2)*, or *Experienced Engineer (Sai's Senior Track)*.
3. **Learning Roadmap** — Visual Level 0 → Level 6 progression with real doc counts and completion status pulled dynamically from `manifest.json`.
4. **Courses** — Structured Course Catalog + Course Player (curriculum sidebar, prerequisites, learning outcomes, embedded lesson reader, bookmark, personal notes, prev/next, knowledge check).
5. **Technologies** — Technology hub dynamically mapped to live indexed docs (Linux, Docker, Kubernetes, Azure, Terraform, Jenkins, GitHub Actions, Argo CD, Security, APIM, Scripting, AI).
6. **Hands-on Labs** — Progressive labs & interactive visualizers (OSI/Request Flow, Docker vs VM & Layers, GitOps Reconciliation).
7. **Projects** — Progressive Beginner → Expert project roadmap + Wipro Healthcare & Independent AI-assisted case studies.
8. **Interview Preparation** — Scenario-based simulator + attempt-before-reveal quizzes + linked lessons + War Story flashcards.
9. **System Design** — Production architecture blueprints with Mermaid diagrams.
10. **Troubleshooting** — Production runbooks and command triage.
11. **Resources** — Curated Open-Source Library (with explicit license notices!), Official Docs, Cheat Sheets, Glossary.
12. **My Learning Progress** — Real `localStorage` metrics, quiz scores, streak, lab status, JSON export/import/reset, theme & daily goal controls.

## 3. Reading & Mobile Ergonomics
- Sidebar collapses cleanly into an accessible mobile drawer on `< lg`.
- Header stays compact on 360px Android screens with `⌘K` search trigger, PWA install, and theme toggle.
- Every code block, Mermaid diagram, and Markdown table scrolls inside its own container without widening the page.
