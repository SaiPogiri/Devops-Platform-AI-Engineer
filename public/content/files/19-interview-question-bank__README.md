# Complete DevOps, Cloud & Platform Interview Question Bank

> **Interactive Practice:** Use the **Interview Prep** tab in the portal for timed mock rounds, 5-dimension self-evaluation, bookmarks, and attempt-before-reveal quizzes!

## Fresher / Level 0–1 (Foundations)
1. **Q:** What happens when you type `https://example.com` into a browser?
   - **Short:** DNS resolves the IP → TCP 3-way handshake → TLS encryption handshake → HTTP request → server/DB response → browser renders HTML/CSS/JS.
   - **Common mistake:** Skipping DNS or confusing HTTP (`80`) with HTTPS (`443`).
2. **Q:** `401 Unauthorized` vs `403 Forbidden`?
   - **Short:** `401` = unauthenticated (invalid/missing token). `403` = authenticated but lacking permission.

## Junior / Mid — Level 2–3 (Docker, CI/CD, Terraform, K8s)
3. **Q:** `CMD` vs `ENTRYPOINT` in a Dockerfile?
   - **Short:** `ENTRYPOINT` sets the fixed executable; `CMD` supplies default arguments that `docker run` can easily override.
4. **Q:** What happens if two engineers run `terraform apply` at the exact same moment?
   - **Short:** With a remote backend that supports locking (e.g., Azure Storage blob lease), the second run waits/fails safely instead of corrupting `.tfstate`.
5. **Q:** `Deployment` vs `StatefulSet` vs `DaemonSet`?
   - **Short:** `Deployment` for stateless APIs; `StatefulSet` for ordered identity/persistent storage (Kafka, Redis, DBs); `DaemonSet` for one pod per node (Defender sensor, log collectors).

## Senior / Lead — Level 4–5 (Security, Troubleshooting, GitOps, SRE)
6. **Q:** Pods stuck in `ImagePullBackOff` on AKS — what do you check first?
   - **Short:** `kubectl describe pod` event message → verify image tag/digest exists, AKS kubelet `AcrPull` RBAC, Private Endpoint DNS, and Kyverno image-signature admission errors.
7. **Q:** Why keep CI and CD decoupled via GitOps (Argo CD)?
   - **Short:** Removes cluster-admin credentials from Jenkins/GHA, preserves immutable Git audit history, and provides automated drift detection + instant rollback.
8. **Q:** How do you defend a `99.9%` SLO when product pushes daily releases?
   - **Short:** Track the **43.2 min/month error budget**. While budget remains, ship rapidly; if burn-rate alerts exhaust budget, pause risky features and focus on stability/rollback automation.

## Architect — Level 6 (AI Platform, Multi-Region, HIPAA, FinOps)
9. **Q:** Design a HIPAA-compliant GenAI assistant on Azure with zero public internet exposure.
   - **Short:** Entra ID/RHBK 26 + App Gateway WAF → Internal APIM AI Gateway (`validate-jwt`, `llm-token-limit`, PII redaction, `llm-emit-token-metric`, no semantic cache for PHI) → Private AKS (non-root FastAPI, Workload Identity, Key Vault CSI, Kyverno) → Private Endpoints to AI Search & multi-region AI Foundry (BAA + modified abuse monitoring check!).
10. **Q:** When should you choose **Azure AI Foundry serverless/PTU** vs. self-hosted **GPU AKS**?
    - **Short:** Default to managed AI Foundry for frontier models & faster time-to-value; use tainted scale-to-zero GPU AKS node pools when evaluating custom open-weight models or strict private residency/latency demands.

> **Connected Case Studies:** [`Wipro 60s War Story Flashcards`](../17-wipro-project-deep-dive/war-story-flashcards.md)
