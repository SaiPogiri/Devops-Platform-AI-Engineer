# 08 — DevSecOps & Supply Chain Security

> **Module 1 of 8 (Verified 2026):** Complete beginner-to-architect guide covering container & IaC scanning (`Trivy`, `Checkov`), SBOM generation (`CycloneDX`, `SPDX`), keyless artifact signing (`Sigstore Cosign`), admission control (`Kyverno` / `OPA Gatekeeper`), passwordless Azure OIDC deployments, and runtime protection (`Microsoft Defender for Containers`).

## Module Files
- **[`README.md`](./README.md)** — Architecture, tool comparisons, deprecated replacements, troubleshooting, and interview Q&A.
- **[`github-actions-supply-chain-oidc.yml`](./github-actions-supply-chain-oidc.yml)** — Production GitHub Actions workflow (`Trivy` → `SBOM` → `Cosign` → `ACR` → `AKS` via Azure OIDC, zero client secrets).
- **[`kyverno-verify-images.yaml`](./kyverno-verify-images.yaml)** — Hardened Kyverno `ClusterPolicy` verifying keyless Cosign signatures with `mutateDigest: true`.
- **[`defender-for-containers-and-runtime.md`](./defender-for-containers-and-runtime.md)** — Microsoft Defender for Containers architecture, threat detections, KQL runtime triage, and interview Q&A.

---

## 1. What Is It & Why Does It Exist?
**DevSecOps** embeds automated security checks and cryptographic trust controls directly into every stage of software delivery—from developer commit and Dockerfile build through registry storage, Kubernetes admission, and live runtime monitoring.

**Problem solved:** Traditional security reviews happen right before release ("bolt-on security"), causing late blocks, unpatched CVEs in base images, hardcoded cloud secrets in CI, and zero proof that a container running in AKS was actually built by your approved CI pipeline.

---

## 2. End-to-End Supply Chain Architecture

```mermaid
flowchart LR
  Dev[Code + Dockerfile + Terraform] --> ScanRepo[SAST / SCA / IaC Scan<br/>SonarQube · Fortify · Black Duck · Trivy · Checkov]
  ScanRepo --> Build[Docker Buildx]
  Build --> ImgScan[Trivy Image Scan<br/>HIGH/CRITICAL Gate]
  ImgScan --> SBOM[Trivy SBOM<br/>CycloneDX + SPDX JSON]
  SBOM --> Push[Push to ACR<br/>Immutable @sha256 Digest]
  Push --> Sign[Sigstore Cosign Keyless Sign<br/>GitHub OIDC → Fulcio → Rekor]
  Sign --> GitOps[Argo CD / AKS Rollout]
  GitOps --> Admit[Kyverno Admission Policy<br/>verifyImages + mutateDigest]
  Admit --> Run[AKS Runtime<br/>Defender for Containers Sensor]
```

### How Keyless Signing Works Internally (No Private Keys!)
1. GitHub Actions requests a short-lived **OIDC JWT** (`permissions: id-token: write`) containing your exact repo, workflow path, and branch ref.
2. **Sigstore Fulcio** validates the OIDC token and issues a short-lived code-signing certificate binding that CI identity to an ephemeral key pair.
3. **Cosign** signs the immutable image digest (`@sha256:...`) and records the signature + certificate in **Rekor** (an immutable transparency log).
4. **Kyverno** intercepts Pod creation inside AKS, verifies the signature + Rekor inclusion + exact `issuer` and `subject` workflow path, and mutates mutable tags into the verified `@sha256` digest before scheduling.

---

## 3. Comparison Matrix: SAST vs SCA vs Container vs IaC Scanners

| Tool | Primary Layer | What It Catches Best | Strengths | Limitations / Blind Spots | Typical Pipeline Stage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SonarQube** | SAST + Code Quality | Code smells, bugs, maintainability, basic security hotspots | Developer-friendly PR feedback, quality gates, multi-language | Shallower taint-analysis security depth than Fortify | PR / Build CI |
| **Fortify** | Enterprise SAST | Deep taint-flow vulnerabilities (SQLi, XSS, SSRF, HIPAA data exposure) | Strong compliance reporting for regulated US Healthcare/banking | Slower scans, higher license cost, false-positive triage effort | Nightly / Release Gate |
| **Black Duck** | SCA (Dependencies & Licenses) | Vulnerable open-source libraries, transitive deps, risky OSS licenses | Deep license compliance + enterprise BOM tracking | Does not scan custom app logic or misconfigured Terraform | Build / Release Gate |
| **Trivy** | All-in-One (Image, FS, IaC, SBOM) | OS + app CVEs, Dockerfile/K8s/Terraform misconfigs (replaced `tfsec`), secrets, SBOM (`CycloneDX`/`SPDX`) | Fast, open-source, single CLI, great SARIF & CI ergonomics | Not a deep SAST taint analyzer like Fortify | PR + Image Build + Cron |
| **Checkov** | IaC & Cloud Posture | Terraform plan JSON, K8s, Helm, Kustomize, Dockerfile policy checks | Rich rule IDs (`CKV_AZURE_*`, `CKV_K8S_*`), great `tfplan.json` graph checks | Narrower container CVE story vs Trivy | PR + Terraform Plan |

> **Deprecated Tools Flagged (2026):**
> - Standalone **`tfsec`** is superseded by **`Trivy` (`trivy config` / `trivy fs --scanners misconfig`)**.
> - Kubernetes **`PodSecurityPolicy` (PSP)** was removed in v1.25 — use **Pod Security Standards (PSS) / PSA**, **Kyverno**, or **OPA Gatekeeper**.
> - AKS **`aad-pod-identity`** is retired — use **Microsoft Entra Workload Identity (OIDC)**.

---

## 4. Essential Copy-Paste Commands

```bash
# 1. Container image vulnerability scan (fail CI on fixable HIGH/CRITICAL)
trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 <acr-name>.azurecr.io/<app>:<tag>

# 2. Scan Terraform & Kubernetes configs (replaces legacy tfsec)
trivy config --severity HIGH,CRITICAL --exit-code 1 ./terraform/
trivy fs --scanners misconfig,secret ./k8s/

# 3. Generate SBOMs (CycloneDX JSON & SPDX JSON)
trivy image --format cyclonedx --output sbom.cdx.json <acr-name>.azurecr.io/<app>@<digest>
trivy image --format spdx-json --output sbom.spdx.json <acr-name>.azurecr.io/<app>@<digest>

# 4. Rescan an existing SBOM when a new zero-day CVE drops
trivy sbom --scanners vuln,license sbom.cdx.json

# 5. Deep IaC scan against rendered Terraform plan JSON (Checkov)
terraform plan -out=tfplan.binary
terraform show -json tfplan.binary > tfplan.json
checkov -f tfplan.json --framework terraform_plan -o sarif

# 6. Verify a keyless Cosign signature manually
cosign verify \
  --certificate-identity="https://github.com/<org>/<repo>/.github/workflows/supply-chain.yml@refs/heads/main" \
  --certificate-oidc-issuer="https://token.actions.githubusercontent.com" \
  <acr-name>.azurecr.io/<app>@<digest>
```

> **Caveat from Official Trivy Docs:** Trivy embeds custom properties inside SBOMs it generates for highest precision. Scanning SBOMs generated by third-party tools may yield reduced detection accuracy. Native CycloneDX XML generation is generally not supported by Trivy.

---

## 5. Production Best Practices & Security Checklist
- **Always sign and deploy by `@sha256` digest**, never mutable tags like `:latest`.
- **Pin exact Kyverno `keyless.subject`** to the approved workflow file and branch (avoid wide org wildcards that let any forked/test workflow sign trusted prod images).
- **Roll out Kyverno with `validationFailureAction: Audit` first**, inspect `PolicyReport` findings, then switch to `Enforce`.
- **Never store Azure client secrets in GitHub** — use federated OIDC credentials with `azure/login@v2` and least-privilege RBAC (`AcrPush` scoped to the registry, `Azure Kubernetes Service Cluster User Role` on AKS).
- **HIPAA Alignment:** Retain SBOMs, scan reports, Rekor verification metadata, and Defender alerts in immutable/long-retention audit storage for compliance evidence.

---

## 6. Common Mistakes & Troubleshooting
1. **Signing a mutable tag instead of the digest** → attacker or overwrite race swaps the image between scan and runtime (TOCTOU).
2. **Missing `id-token: write` permission** → both `azure/login@v2` OIDC and `cosign sign` fail immediately with token acquisition errors.
3. **Kyverno blocking system pods (`kube-system`)** → exclude system namespaces carefully or scope `imageReferences` to your ACR domain only.
4. **Blocking builds on unfixed upstream CVEs** → teams disable security gates entirely; use `--ignore-unfixed` with documented exception expiry and compensating runtime controls.
5. **Passing `terraform` raw directory only to Checkov** → scanning rendered `tfplan.json` catches resolved variables and module defaults raw HCL scanning misses.

---

## 7. Interview Q&A (Level 1 → Level 6)

### Q1 (Level 2 — Practical): Why did you run SonarQube, Fortify, and Black Duck together at Wipro?
- **Short answer:** They inspect different risk layers — SonarQube covers code quality and fast PR feedback, Fortify catches deep taint-flow security bugs across custom code, and Black Duck audits third-party open-source dependencies and licenses.
- **Detailed answer:** Overlapping them reduces blind spots in a HIPAA-regulated platform. Pairing them today with Trivy (container + IaC + SBOM) and Checkov (Terraform plan policy) completes the supply-chain chain from source code to running container.
- **Follow-up:** *How do you keep developers from bypassing slow security gates before a release deadline?* (Fast checks on PRs, deep scans async/scheduled + scoped release gates, and time-boxed documented risk exceptions.)

### Q2 (Level 4 — Architecture): Explain Sigstore Cosign keyless signing vs traditional GPG/private-key signing.
- **Short answer:** Keyless signing eliminates long-lived private keys that leak or need rotation. GitHub Actions OIDC proves *which workflow* ran, Fulcio mints a short-lived certificate, and Rekor records an auditable transparency-log entry.
- **Detailed answer:** At admission time, Kyverno verifies the image digest against the expected `issuer` and exact `subject` workflow URL rather than checking a static public key file.
- **Trade-off / Follow-up:** *What happens in an air-gapped or private enterprise environment where nodes cannot reach public `rekor.sigstore.dev`?* (Run self-hosted Sigstore stack or verify against cached/mirrored Rekor/Fulcio roots.)

### Q3 (Level 5 — Scenario): An urgent zero-day CVE hits an OpenSSL library. How do you know which of 100+ microservices are impacted in 5 minutes?
- **Short answer:** Query your stored SBOMs (`CycloneDX`/`SPDX`) with `trivy sbom` or registry vulnerability explorer rather than rebuilding or shelling into 100+ pods.
- **Detailed answer:** SBOMs turn a multi-hour incident discovery scramble into an instant dependency lookup. Patch the base image, rebuild through CI, rescan, re-sign, update the GitOps tag/digest, and roll out via Argo CD while Defender monitors live runtime behavior.

### Q4 (Level 6 — Trade-off): Kyverno vs OPA Gatekeeper — which would you pick for AKS?
- **Short answer:** Kyverno for faster Kubernetes-native YAML adoption and built-in `verifyImages`/mutation ergonomics; OPA Gatekeeper if your org already standardizes on Rego across non-Kubernetes platforms (API gateways, Terraform, Envoy).
- **Note:** Newer Kyverno releases also offer CEL-based `ImageValidatingPolicy`, reducing external DSL friction even further.

---

## 8. Verified Official Documentation
- Trivy Documentation: https://trivy.dev/
- Trivy SBOM Docs: https://trivy.dev/latest/docs/supply-chain/sbom/
- Checkov Documentation: https://www.checkov.io/
- Kyverno Verify Images: https://kyverno.io/docs/writing-policies/verify-images/
- GitHub Actions `azure/login`: https://github.com/marketplace/actions/azure-login
- Microsoft Defender for Containers: https://learn.microsoft.com/en-us/azure/defender-for-cloud/defender-for-containers-introduction
- Sigstore Cosign Documentation: https://docs.sigstore.dev/
- OWASP Top 10: https://owasp.org/www-project-top-ten/
