# Supply Chain Security, Secrets, CI/CD Gates, Reporting & Safe Rollout

> **Status Note:** All workflows and controls in this lesson are written for modern DevSecOps practices (CycloneDX/SPDX SBOMs, Sigstore Cosign, keyless OIDC, Kyverno/Ratify verification) and should be tested in a staging environment before production enforcement.

---

## 13. Container Image Security & Signed Artifacts

Enforce trust across the entire artifact chain: **Source → Build → Scan → SBOM → Sign → Registry → Admission Verify**.

| Layer | Control | Example Tools |
|---|---|---|
| Base Image | Minimal/distroless, pinned by `@sha256:` digest | Chainguard / Distroless / Alpine hardened |
| Registry Access | Allow **only** corporate registries (block Docker Hub pulls in prod) | Kyverno / Gatekeeper / Azure Policy |
| Vulnerability Scanning | Fail CI on CRITICAL/HIGH fixable CVEs; rescan nightly in registry | Trivy, Grype, Microsoft Defender for Containers, Amazon Inspector |
| SBOM Generation | Produce CycloneDX or SPDX JSON on every build and attach to registry | `trivy image --format cyclonedx`, `syft` |
| Cryptographic Signing | Keyless OIDC signing (Sigstore Fulcio + Rekor) or KMS-backed Cosign keys | `cosign sign`, GitHub Artifact Attestations |
| Runtime Admission Verification | Verify signature & attestation at `kube-apiserver` admission time | Kyverno `verifyImages`, Ratify + Gatekeeper |

### Kyverno `verifyImages` Example (Conceptual — Verify Exact Issuer/Subject)
```yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: verify-signed-prod-images
spec:
  validationFailureAction: Audit   # Promote to Enforce after ALL prod pipelines sign images
  rules:
    - name: check-cosign-signature
      match:
        any:
          - resources:
              kinds: ["Pod"]
              namespaces: ["payments-prod"]
      verifyImages:
        - imageReferences: ["mycorp.azurecr.io/*"]
          mutateDigest: true       # Pins tag to immutable @sha256 digest!
          verifyDigest: true
          attestors:
            - entries:
                - keyless:
                    subject: "https://github.com/my-org/*/.github/workflows/release.yml@refs/heads/main"
                    issuer: "https://token.actions.githubusercontent.com"
                    rekor:
                      url: https://rekor.sigstore.dev
```
> **Security Implication:** `verifyImages` blocks an attacker who compromises a developer's laptop and pushes a rogue image manually to ACR — because the image lacks a valid signature minted by the protected `main` release workflow.

---

## 14. Secrets Management & Compliance Policies

### Non-Negotiable Rules
1. **Zero secrets in Git** — block pre-commit + CI (`gitleaks`, `trufflehog`, GitHub Secret Scanning Push Protection).
2. **Zero plaintext secrets in CI logs, Helm values, or Terraform `.tfvars` committed to Git.**
3. **Prefer passwordless Workload Identity / OIDC** over static API keys, service principal secrets, or kubeconfigs.
4. **Centralized secret vaults** (Azure Key Vault, AWS Secrets Manager, GCP Secret Manager, HashiCorp Vault) with:
   - Automatic rotation policies (≤ 90 days for DB passwords/certs; shorter via dynamic secrets).
   - Access logging enabled (who read which secret, when, from where).
   - Network firewall / private endpoint restriction.
5. **Syncing into Kubernetes:** Use **Secrets Store CSI Driver** (mounts directly into pod tmpfs memory — avoids storing plaintext in etcd!) or **External Secrets Operator (ESO)** with KMS-encrypted etcd at rest.

### Policy Check Examples
- Reject Kubernetes `Pod` specs whose `env` variables reference hard-coded strings matching `PASSWORD`, `SECRET`, `API_KEY`, `TOKEN` without `valueFrom`.
- Require KMS/CMK encryption on etcd and secret vaults.
- Rotate immediately on suspected leak — deleting a Git commit does **not** un-leak a committed secret!

---

## 15. CI/CD Quality & Security Gates

Separate **fast developer feedback** from **hard release gates**:

| Pipeline Stage | Gate Check | Blocking Policy |
|---|---|---|
| Pre-commit / PR | Secret scanning (`gitleaks`), lint, unit tests, `trivy config` (IaC), `hadolint` | Block merge |
| PR Build | SAST (SonarQube / Semgrep / CodeQL), SCA dependencies (Black Duck / Trivy fs) | Block on New CRITICAL/HIGH or license violation |
| Image Build | Container scan (`trivy image --ignore-unfixed`), SBOM generation, Cosign sign | Block push/promote on fixable CRITICAL |
| Pre-Prod / Deploy | `terraform plan` + `conftest`, `kyverno test` / `gator verify`, smoke tests | Block apply/sync |
| Scheduled Nightly | Re-scan deployed image digests for **newly disclosed zero-days** (e.g., Log4Shell) | Alert + open remediation ticket |

> **Anti-Pattern Warning:** Blocking merges on **unfixed** vendor CVEs (`--ignore-unfixed` omitted) causes engineers to habitually bypass security gates altogether. Filter by **fixable + exploitability (EPSS / KEV)** and maintain a documented **VEX (Vulnerability Exploitability eXchange)** / time-bound exception process.

---

## 16. Governance Reporting, Exemptions & Remediation

A policy without an **exemption workflow** gets turned off during the first P1 incident.

### Required Exemption Record Fields
Every policy exception (Gatekeeper `Exception` / Kyverno `PolicyException` / Azure Policy Exemption / Jira waiver) MUST include:
- **Specific resource / namespace scope** (never wildcard `*`)
- **Owner email / team**
- **Business justification + compensating controls** (e.g., WAF rule / strict NetworkPolicy)
- **Hard expiration date** (30–90 days max; auto-alerts 14 days before expiry)
- **Approver** (Security / Platform Lead — never self-approved!)

### Detective Reporting Stack
- **Kubernetes:** Kyverno `PolicyReport` + **Policy Reporter UI** → Prometheus metrics → Grafana executive compliance dashboard.
- **Multi-Cloud:** Azure Policy Compliance %, AWS Security Hub (CIS / FSBP), GCP Security Command Center.
- **Remediation SLAs (Example Enterprise Standard):**
  - `CRITICAL` (actively exploited / public exposure): 24–72 hours
  - `HIGH`: 14 days
  - `MEDIUM`: 30–60 days
  - `LOW`: Next planned maintenance cycle

---

## 17. Policy Rollout, Testing, Versioning & Rollback

### Safe 5-Stage Policy Lifecycle (Zero-Outage Governance)
```text
Stage 1: Author & Unit Test     → Rego/Kyverno/CEL in Git + positive & negative unit tests
Stage 2: CI Dry-Run             → Evaluate against current prod manifests in PR without blocking
Stage 3: Cluster Audit / DryRun → Deploy with enforcementAction: dryrun / Audit for 7–14 days
Stage 4: Warn Mode              → Flip to warn so devs see warnings on kubectl apply / CI logs
Stage 5: Enforce (Progressive)  → Sandbox → Dev → UAT → Prod (wave by namespace / OU)
```

### Versioning & Emergency Rollback
- Store policies in a dedicated versioned Git repository (e.g., `platform-policies`), tagged with SemVer (`v1.4.0`), reconciled via Argo CD.
- **Keep a tested Break-Glass Procedure:**
  1. Never edit live policies ad-hoc without documenting an incident ticket — commit a revert PR or patch `enforcementAction` back to `warn`/`Audit` via GitOps.
  2. Maintain a **break-glass kubeconfig/RBAC role** restricted to Platform Leads with immutable audit logging + instant Slack/PagerDuty alert whenever used.
  3. **Post-rollback:** Capture the blocked payload, add a regression test or narrow `PolicyException`, and re-enable `Enforce` within 48 hours.

---

## References
- [Sigstore Cosign Documentation](https://docs.sigstore.dev/)
- [Kyverno Verify Images](https://kyverno.io/docs/writing-policies/verify-images/)
- [NIST SP 800-218 SSDF](https://csrc.nist.gov/projects/ssdf)
- [Secrets Store CSI Driver](https://secrets-store-csi-driver.sigs.k8s.io/)

## Interview Questions (Senior / Principal)
1. **A newly enforced Kyverno image-signing policy blocks a P1 hotfix deployment. What is the right balance between security and availability?** *(Answer: Issue a time-bound, narrow `PolicyException` scoped strictly to that single Deployment/digest for 24h with VP/SecOps approval and audit trail, rather than disabling the ClusterPolicy cluster-wide. Then fix the signing pipeline root cause.)*
2. **Why is `--ignore-unfixed` often used in CI gates, yet dangerous if used without nightly rescans?** *(Answer: It prevents blocking releases on issues with no patch available, keeping delivery moving — but you must run nightly rescans + runtime controls/WAF so the moment an upstream patch ships, teams get notified to rebuild.)*
3. **Explain how GitHub Actions + Sigstore keyless Cosign eliminates signing-key management risk.** *(Answer: GitHub issues a short-lived OIDC token proving exact repo/workflow/ref; Fulcio mints an ephemeral X.509 cert bound to that identity; the signature + cert hash are logged in Rekor transparency log. No long-lived private key exists to steal or rotate.)*
4. **How do you measure whether your platform governance program is working vs. just creating bureaucracy?** *(Answer: Track % compliant resources over time, Mean Time to Remediate critical violations, number/age of expired exemptions, deployment failure rate due to surprise policy blocks, and developer survey friction score.)*

---

## Practical Self-Check Exercises
1. **Exercise 1 (Cosign & SBOM):** Explain how a nightly Trivy rescan of deployed `@sha256` digests catches newly disclosed zero-days even when `--ignore-unfixed` is enabled in PR checks.
2. **Exercise 2 (Exemption Hygiene):** Draft a 5-field policy exemption record for a 48-hour P1 hotfix without disabling the cluster-wide `ClusterPolicy`.
3. **Exercise 3 (Rollout Drill):** Walk through the 5-stage rollout lifecycle (`Unit Test → CI Dry-Run → Audit → Warn → Enforce`) and explain the rollback trigger for each stage.
