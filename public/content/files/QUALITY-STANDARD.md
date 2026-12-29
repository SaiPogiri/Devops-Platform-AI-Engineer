# Knowledge Base Quality Standard

Every deep-dive technical topic in `interview-preparation/` follows these engineering documentation standards.

---

## 1. Mandatory 20-Section Topic Structure

1. **What is it?** — Plain-English definition first.
2. **Why does it exist?** — Historical or operational context.
3. **What problem does it solve?** — Concrete engineering pain points.
4. **How does it work internally?** — Under-the-hood mechanics, protocols, data flows.
5. **Architecture and components** — Mermaid diagram + responsibility breakdown.
6. **Important terminology** — Clear glossary of acronyms and terms.
7. **Real-world use cases** — Enterprise and healthcare/regulated examples where applicable.
8. **Practical implementation** — Step-by-step setup notes.
9. **Configuration examples** — Valid YAML, Terraform, Jenkinsfile, GitHub Actions, Bash, PowerShell, or Python with explicit `<placeholder>` markers.
10. **Commands** — Exact CLI invocations and flags.
11. **Troubleshooting** — Symptoms → causes → investigation sequence → commands → fix.
12. **Security considerations** — Least privilege, secrets, network isolation, HIPAA/compliance alignment.
13. **Performance considerations** — Scaling, bottlenecks, resource sizing, latency.
14. **Production best practices** — Checklists for real clusters and regulated orgs.
15. **Common mistakes** — Anti-patterns interviewers probe for.
16. **Interview questions** — Progressive Level 1 → Level 6 prompts.
17. **Advanced scenarios** — Multi-region, failure-injection, and trade-off discussions.
18. **Comparison with alternatives** — Objective trade-off table (never hype).
19. **Official documentation** — Direct links verified against `SOURCE-INDEX.md`.
20. **Quick revision notes** — High-signal summary for the night before an interview.

---

## 2. Interview Answer Format

Every interview answer uses a structured engineering voice:

- **Short answer:** What to say in the first 15–30 seconds.
- **Detailed answer:** Technical mechanics and reasoning.
- **Real-world example:** How it runs in production.
- **My project connection:** Strictly tied to documented Wipro experience or personal prototypes (`Spotin`, `Vochr`, `AquaV`) — **never fabricated**.
- **Follow-up:** Likely interviewer counter-question.
- **Advanced perspective:** Senior / Lead / Architect trade-off thinking.
- **Common mistakes / What the interviewer is testing:** Explicit signal checklist.

---

## 3. Truthfulness & `[VERIFY WITH USER]` Policy

- Resume PDF (`/public/assets/aistudio/Sai_Pogiri_DevOps_Resume_31e6089a.pdf`) is the sole source of truth for commercial claims.
- Never invent SLA percentages, exact cluster sizes, cost savings, incident dates, or ownership claims not present in the resume.
- Whenever a detail strengthens an interview answer but is missing from the resume (e.g., exact Azure regions, exact MTTR drop, Jenkins agent OS mix, Terraform state locking storage config), mark it explicitly as **`[VERIFY WITH USER]`**.
- Always distinguish **commercial production experience (Wipro)** from **AI-assisted personal prototypes (`Spotin`, `Vochr`, `AquaV`)**.

---

## 4. Hands-On Lab Safety Rules

- Default to local or free-tier tools (`kind`, `k3d`, Docker, Terraform local/validate, Python venv) whenever possible.
- Clearly label any command that can **incur cloud charges**, **modify IAM/network rules**, **expose credentials**, or **delete data**.
- Never commit real secrets, tokens, connection strings, or production hostnames. Use explicit `<PLACEHOLDER>` values.
- Flag any unexecuted manifest as `Needs Hands-On Validation` in `CONTENT-STATUS.md`.
