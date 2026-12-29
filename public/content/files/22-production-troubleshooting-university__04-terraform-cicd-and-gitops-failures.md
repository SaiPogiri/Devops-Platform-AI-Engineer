# Production Troubleshooting University — Terraform, CI/CD & Argo CD GitOps Failures

> **Level 3–4 · Module 22.4** · Covers Terraform state/drift/provider outages, Jenkins/GitHub Actions/Azure DevOps pipeline failures, and Argo CD OutOfSync/Degraded incidents.

---

## Failure 1: Terraform State Lock Stuck, Drift & Accidental Production Modification

### 1. Symptoms & Business Impact
- Pipelines fail with `Error acquiring the state lock`.
- `terraform plan` unexpectedly proposes `-/+ destroy and then create replacement` on a live production database or AKS cluster!
- **Business Impact:** Blocked infrastructure fixes or catastrophic production data/cluster recreation.

### 2. Possible Root Causes
- Cancelled CI job died before releasing state lease/lock in Azure Blob / S3+DynamoDB.
- Manual portal edits (ClickOps) caused drift between live cloud and state.
- Renamed resource/module block without `moved {}` block → Terraform interprets rename as **destroy + recreate**.
- Unpinned provider version pulled a breaking major upgrade (`azurerm` v3 → v4).

### 3. How to Identify the Problem
Read the lock ID/owner metadata and inspect `plan` diff specifically for `-/+` (replace) and `-` (destroy).

### 4. Commands & Tools to Investigate
```bash
# Inspect saved plan safely (never pipe plan straight to apply!)
terraform plan -out=tfplan.binary
terraform show -json tfplan.binary | jq '.resource_changes[] | select(.change.actions[] | test("delete")) | {address, actions: .change.actions}'

# Lock info / safe unlock ONLY after verifying NO active job runs!
terraform force-unlock <LOCK_ID>

# Inspect state without mutating cloud
terraform state list
terraform state show azurerm_kubernetes_cluster.aks
```

### 5. How to Interpret Output
- `actions: ["delete", "create"]` → **DESTRUCTIVE replacement**! Stop immediately.
- Lock `Who:` matches a dead/aborted CI run timestamp → safe to break lease **after team confirmation**.

### 6. Step-by-Step Diagnosis
1. Verify zero active pipeline runs hold the lock before using `force-unlock`.
2. Audit `plan` JSON for unexpected deletes/replacements.
3. Compare live Azure Portal / AWS Console attributes with HCL to isolate ClickOps drift.

### 7. Immediate Mitigation
- Cancel apply immediately; never approve destructive plans without rollback/backup verification.
- Restore corrupted state from Azure Blob **versioning/soft-delete** or S3 versioning snapshot.

### 8. Permanent Resolution
- Add `prevent_destroy = true` lifecycle rules on stateful databases, Key Vaults, and prod AKS.
- Use `moved {}` blocks when refactoring modules.
- Enforce **OPA / Conftest / Checkov** checks rejecting any PR containing unexpected `delete` actions on protected resources.

### 9. Preventive Controls & Alerts
- Separate state files per environment (`dev`, `qa`, `prod`) + least-privilege RBAC.
- Alert on manual Portal edits via Azure Activity Log / CloudTrail.

### 10. Realistic Production Incident Scenario
An engineer renames `module "aks_prod"` to `module "platform_aks"` to standardize naming. Without a `moved` block, `terraform plan` proposes destroying the entire 120-microservice HIPAA cluster! A Conftest policy gate catches `"delete"` on `azurerm_kubernetes_cluster` in the PR before anyone clicks Approve.

### 11. RCA & Interview Questions
- **Q1:** How do you safely refactor a Terraform module name without recreating production resources?
- **Q2:** When is `terraform force-unlock` safe — and what disaster happens if run prematurely?

---

## Failure 2: Jenkins, GitHub Actions & Azure DevOps Pipeline Failures

### 1. Symptoms & Business Impact
- CI builds fail intermittently with `Agent offline`, `No space left on device`, `AADSTS70021` (OIDC mismatch), or `403 Resource not accessible by integration`.
- **Business Impact:** Blocked security hotfixes and stalled release trains.

### 2. Possible Root Causes
- **Jenkins:** Build agent disk full (old Docker layers/workspaces), JVM heap exhaustion, expired plugin/credential, or stale webhook URL.
- **GitHub Actions:** `id-token: write` permission missing, federated credential `sub` claim mismatch (branch vs. environment subject!), or `bun.lock` vs `package-lock.json` cache mismatch.
- **Azure DevOps:** Expired service connection (if still using legacy SP secret instead of Workload Identity Federation) or parallel job queue exhaustion.

### 3. Commands & Tools to Investigate
```bash
# Check GitHub Actions OIDC / workflow syntax locally (actionlint)
actionlint .github/workflows/*.yml

# Jenkins workspace / Docker cleanup diagnostics on build agent
df -h && docker system df
curl -sS -o /dev/null -w "%{http_code}\n" https://<JENKINS_URL>/login

# Verify Azure Federated Credential subject mapping
az ad app federated-credential list --id <APP_OBJECT_ID> -o table
```

### 4. How to Interpret Output
- `AADSTS70021: No matching federated identity record found` → GitHub Actions `sub` claim (e.g., `environment:prod`) does not exactly match Entra federated credential!
- `Dependencies lock file is not found` → `setup-node` `cache: npm` configured without `package-lock.json`.

### 5. Step-by-Step Diagnosis
1. Distinguish **code/test failure** vs. **runner/infra failure** vs. **auth/permission failure**.
2. Inspect exact OIDC `iss`/`aud`/`sub` claims against Azure/AWS federated trust policy.
3. Verify runner disk space, DNS, and outbound proxy rules.

### 6. Immediate Mitigation
- Restart stuck ephemeral runner / prune build cache.
- Re-run failed job only after confirming transient infra failure (never blindly mask flaky tests).

### 7. Permanent Resolution
- Migrate to **ephemeral containerized runners** + passwordless **OIDC / Workload Identity Federation**.
- Pin action versions to **commit SHAs** (`uses: actions/checkout@<SHA>`).

### 8. Preventive Controls & Alerts
- Alert on CI queue wait time > 10 min, build failure rate spike, and agent disk > 80%.

### 9. Realistic Production Incident Scenario
A GitHub Actions deploy job suddenly fails with `AADSTS70021` after a team adds `environment: production` to the YAML job for manual approval. Adding the environment changed the OIDC `sub` claim from `ref:refs/heads/main` to `environment:production`! Updating the Entra federated credential restores passwordless deploys immediately.

### 10. RCA & Interview Questions
- **Q1:** Why does adding a GitHub Actions `environment:` break an existing Azure OIDC login?
- **Q2:** How do you troubleshoot a Jenkins build that passes locally but fails on CI?

---

## Failure 3: Argo CD Stuck `OutOfSync`, `Degraded`, CRD Limit & Sync-Wave Deadlock

### 1. Symptoms & Business Impact
- Argo CD displays `OutOfSync` forever, `ComparisonError`, or `SyncFailed: metadata.annotations: Too long: must have at most 262144 bytes`.
- **Business Impact:** Production silently runs stale versions or blocks critical rollback/promotions.

### 2. Possible Root Causes
- Live cluster mutating controller (HPA `replicas`, webhook-injected annotations, operator status fields) conflicting with Git desired state.
- Large CRD (Prometheus Operator, Kyverno) exceeding Kubernetes `last-applied-configuration` 262 KB client-side annotation limit.
- Broken **sync-wave** ordering (e.g., Wave 1 Job waits on Service created in Wave 2!).
- Deleted/stale repo credentials or malformed Helm/Kustomize template (`ComparisonError`).

### 3. Commands & Tools to Investigate
```bash
argocd app get <APP_NAME>
argocd app diff <APP_NAME> --local <PATH>
argocd app logs <APP_NAME> --tail 100
kubectl logs -n argocd deploy/argocd-repo-server --tail=100
kubectl logs -n argocd deploy/argocd-application-controller --tail=100
```

### 4. How to Interpret Output
- `argocd app diff` shows only `/spec/replicas` shifting → HPA is modifying replicas managed by Git (`ignoreDifferences` needed!).
- `Too long: must have at most 262144 bytes` → enable `ServerSideApply=true` in `syncOptions`!
- `ComparisonError` → Helm/Kustomize rendering error in `argocd-repo-server`, **not** a cluster fault.

### 5. Step-by-Step Diagnosis
1. Run `argocd app diff` to see the exact field causing drift.
2. Check `argocd-repo-server` logs for template/Git auth errors.
3. Inspect sync-wave annotations (`argocd.argoproj.io/sync-wave`) and PreSync/Sync hook jobs.

### 6. Immediate Mitigation
- Run targeted manual `argocd app sync --dry-run` first; fix stuck terminating hook Job cleanly if deadlocked.

### 7. Permanent Resolution
- Enable `ServerSideApply=true` on CRD/operator apps.
- Remove `spec.replicas` from Git when HPA manages scaling (or configure `ignoreDifferences` + `RespectIgnoreDifferences=true`).
- Test `kustomize build` / `helm template` in PR CI before merge!

### 8. Preventive Controls & Alerts
- Alert on `argocd_app_info{sync_status="OutOfSync"}` > 15m and `health_status="Degraded"` > 5m.

### 9. Realistic Production Incident Scenario
After upgrading `kube-prometheus-stack`, Argo CD fails with `metadata.annotations: Too long (262144 bytes)`. Enabling `syncOptions: ["ServerSideApply=true"]` removes the client-side annotation limit and completes sync cleanly in 40 seconds.

### 10. RCA & Interview Questions
- **Q1:** How do you resolve an Argo CD `OutOfSync` caused by HPA scaling?
- **Q2:** Why does `ServerSideApply=true` solve large CRD sync failures?

---

## Official References
- Terraform State & Locking: https://developer.hashicorp.com/terraform/language/state
- GitHub Actions OIDC with Azure: https://learn.microsoft.com/en-us/azure/developer/github/connect-from-azure-openid-connect
- Argo CD Troubleshooting & Server-Side Apply: https://argo-cd.readthedocs.io/en/stable/user-guide/sync-options/

---

## Practical Self-Check Exercises
1. **Exercise 1 (Terraform Drift & Rename):** Given a renamed `azurerm_storage_account` block that triggers `destroy + create`, write the exact `moved {}` block that preserves the live cloud resource.
2. **Exercise 2 (Argo CD `OutOfSync`):** Name 3 causes of perpetual `OutOfSync` loops when `selfHeal: true` is enabled, and write the exact `ignoreDifferences` snippet for HPA-managed `spec.replicas`.
3. **Exercise 3 (CI/CD Pipeline Failure):** Trace how to triage a GitHub Actions OIDC login failure (`AADSTS70021: No matching federated identity record found`) in under 2 minutes.
