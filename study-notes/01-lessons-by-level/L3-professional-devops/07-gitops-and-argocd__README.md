# GitOps & Argo CD (Scaling 100+ Microservices)

> **Level 4 · Prerequisites:** Level 3 Kubernetes & CI/CD fundamentals · **Estimated Time:** 32 minutes
>
> **Resume Alignment:** Directly aligned with Wipro experience implementing Argo CD GitOps delivery with automated sync, rollback, and drift detection supporting weekly production releases across 100+ microservices.

## Learning Objectives
1. Explain the **4 principles of GitOps** and why **pull-based delivery** beats CI push-based `kubectl apply`.
2. Structure **AppProject**, **Application**, and **ApplicationSet (Matrix generator)** manifests for multi-environment microservices.
3. Diagnose **OutOfSync**, **Degraded**, and stuck **Progressing** Argo CD apps safely without fighting self-heal.
4. Implement safe **rollbacks, sync waves, `ignoreDifferences`, and drift guardrails** in production AKS clusters.

## 1. Plain-English Analogy: Thermostat vs. Manual Heater
- **CI Push (`kubectl apply` in Jenkins/Actions):** Someone walks into the room every hour and manually turns the heater dial. If someone opens a window (drift), the system never knows.
- **GitOps Pull (Argo CD):** Git stores the *desired temperature*. Argo CD sits **inside the cluster**, continuously measures the actual room, and automatically corrects drift to match Git — with full audit history and PR approvals.

## 2. Companion File
- [`argocd-appproject-applicationset.yaml`](./argocd-appproject-applicationset.yaml) — Production `AppProject` with RBAC/destination guardrails + `ApplicationSet` (Matrix generator combining environments × microservice directories) with automated prune/self-heal and Server-Side Apply.

## 3. Sync Lifecycle & Rollback Flow

```mermaid
flowchart LR
    Repo[(GitOps Config Repo<br/>apps/*/overlays/*)] --> AppSet[Argo CD ApplicationSet<br/>Matrix / Git Generator]
    AppSet --> Apps[Generated Applications<br/>dev / qa / uat / prod]
    Apps --> Ctrl[Application Controller]
    Ctrl -->|ServerSideApply + Prune| AKS[AKS Clusters<br/>100+ Microservices]
    AKS -->|Drift Detected| Ctrl
```

**Core Components Inside the `argocd` Namespace:**
- **`argocd-repo-server`:** Clones Git repos and renders Helm/Kustomize templates into plain Kubernetes YAML.
- **`argocd-application-controller`:** Compares *Desired State* (Git) vs *Live State* (Kubernetes API) and executes syncs/health checks.
- **`argocd-applicationset-controller`:** Automatically generates/deletes `Application` CRs from directories, clusters, or matrices.
- **`argocd-server`:** Exposes UI, gRPC/REST API, and SSO/OIDC authentication (Entra ID / Keycloak).

## 4. Safe Repo Layout & Sync Waves
Separate your **application source repo** (code + Dockerfile + CI) from your **GitOps config repo** (Kustomize overlays / Helm values + environment tags) so every cluster change has a clean commit history and never triggers infinite CI loops.

```yaml
# Example sync-wave ordering inside Kubernetes manifests
metadata:
  annotations:
    argocd.argoproj.io/sync-wave: "-1"   # Run DB migration Job or ConfigMap first
    argocd.argoproj.io/hook: PreSync
    argocd.argoproj.io/hook-delete-policy: HookSucceeded
```

- **Wave `-2` / `-1`:** Namespaces, `SecretProviderClass`, DB migration `PreSync` hooks.
- **Wave `0` (default):** Core `Deployment`, `Service`, `Ingress` / `HTTPRoute`.
- **Wave `1+`:** Smoke test `PostSync` jobs, synthetic canary verification, alerting annotations.

## 5. Troubleshooting OutOfSync & Degraded Apps

```bash
# Inspect sync diff without mutating the cluster
argocd app diff <APP_NAME>

# Force hard refresh (clear cached Git manifest)
argocd app get <APP_NAME> --hard-refresh

# Inspect sync history and roll back safely to a prior revision ID
argocd app history <APP_NAME>
argocd app rollback <APP_NAME> <REVISION_ID>

# Check Argo CD controller and repo-server logs when rendering hangs
kubectl logs -n argocd deploy/argocd-repo-server --tail=100
kubectl logs -n argocd statefulset/argocd-application-controller --tail=100

# Common root causes for stuck Progressing / Degraded:
# 1. Missing PodDisruptionBudget / unschedulable GPU taint
# 2. Failed SecretProviderClass CSI mount (Workload Identity federated credential mismatch)
# 3. Invalid CRD schema or webhook rejection (Kyverno image signature failure)
```

> **Critical Rollback Rule:** Running `argocd app rollback` with `auto-sync` enabled will immediately be **reverted by self-heal** back to `HEAD` in Git unless you disable auto-sync temporarily or — better — **`git revert` the bad commit** in the GitOps repository!

## 6. Common Mistakes & Production Pitfalls

| Mistake | Impact | Prevention |
| :--- | :--- | :--- |
| Running `prune: true` without testing `ApplicationSet` filters | Accidentally deletes prod apps when a folder is renamed or Git returns empty | Use `preserveResourcesOnDeletion` on sensitive clusters and require PR review on GitOps repo. |
| Leaving HPA-managed `spec.replicas` in Git without `ignoreDifferences` | Argo CD constantly fights HPA and resets replicas to `2` during traffic spikes | Omit `replicas` from Deployments managed by HPA **or** configure `ignoreDifferences` + `RespectIgnoreDifferences=true`. |
| Pushing secrets directly to GitOps repo in plaintext | Permanent credential leak in Git history | Use External Secrets Operator or Azure Key Vault + Secrets Store CSI + Workload Identity. |
| Putting everything in the `default` `AppProject` | Any team can deploy cluster-scoped RBAC or into `kube-system` | Enforce dedicated `AppProject` manifests per domain/team with strict `destinations` and `clusterResourceWhitelist`. |
| Giving Argo CD unrestricted `cluster-admin` everywhere | Compromised repo-server equals total cluster takeover | Scope destination RBAC where feasible and lock down Git repo write permissions + signed commits. |

## 7. Interview Guardrail Questions
1. **Q:** Why use an `AppProject` in Argo CD?
   - **A:** Restricts which source Git repositories, target clusters, namespaces, and cluster-scoped resources a team can deploy — enforcing multi-tenant least privilege.
2. **Q:** Why enable `ServerSideApply=true`?
   - **A:** Avoids the 262 KB `kubectl.kubernetes.io/last-applied-configuration` annotation limit on large CRDs and improves field-ownership conflict resolution.
3. **Q:** Should `prune: true` and `selfHeal: true` always be on in Production?
   - **A:** Yes when Git is the single source of truth — **paired with PR branch protection**, `ignoreDifferences` for HPA-managed `replicas`, and `CreateNamespace=false` if namespaces are Terraform-managed.

## 8. Practical Self-Check Exercises
1. **Drift Test Drill:** Explain step-by-step what happens 30 seconds after an on-call engineer runs `kubectl scale deploy payments --replicas=10` manually in a namespace controlled by Argo CD with `selfHeal: true`.
2. **HPA Conflict Fix:** Write the `ignoreDifferences` block needed in an `Application` spec so Argo CD ignores `/spec/replicas` on `apps/Deployment` objects managed by a `HorizontalPodAutoscaler`.
3. **Safe Rollback Design:** A release breaks checkout in production. Why should you prefer `git revert` over `argocd app rollback`, and when *is* a temporary `auto-sync` pause justified during an emergency?
4. **AppProject Review:** Inspect [`argocd-appproject-applicationset.yaml`](./argocd-appproject-applicationset.yaml) and identify two blast-radius limits it enforces.

## 9. Official References
- Argo CD Documentation: https://argo-cd.readthedocs.io/en/stable/
- ApplicationSet Matrix Generator: https://argo-cd.readthedocs.io/en/stable/operator-manual/applicationset/Generators-Matrix/
- Argo CD Sync Options & Server-Side Apply: https://argo-cd.readthedocs.io/en/stable/user-guide/sync-options/
- OpenGitOps Principles: https://opengitops.dev/
