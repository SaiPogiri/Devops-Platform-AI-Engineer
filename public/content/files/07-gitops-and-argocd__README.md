# GitOps & Argo CD (Scaling 100+ Microservices)

> **Resume Alignment:** Directly aligned with Wipro experience implementing Argo CD GitOps delivery with automated sync, rollback, and drift detection supporting weekly production releases across 100+ microservices.

## Companion File
- [`argocd-appproject-applicationset.yaml`](./argocd-appproject-applicationset.yaml) — Production `AppProject` with RBAC/destination guardrails + `ApplicationSet` (Matrix generator combining environments × microservice directories) with automated prune/self-heal and Server-Side Apply.

## Sync Lifecycle & Rollback Flow

```mermaid
flowchart LR
    Repo[(GitOps Config Repo<br/>apps/*/overlays/*)] --> AppSet[Argo CD ApplicationSet<br/>Matrix / Git Generator]
    AppSet --> Apps[Generated Applications<br/>dev / qa / uat / prod]
    Apps --> Ctrl[Application Controller]
    Ctrl -->|ServerSideApply + Prune| AKS[AKS Clusters<br/>100+ Microservices]
    AKS -->|Drift Detected| Ctrl
```

## Troubleshooting OutOfSync & Degraded Apps

```bash
# Inspect sync diff without mutating the cluster
argocd app diff <APP_NAME>

# Force hard refresh (clear cached Git manifest)
argocd app get <APP_NAME> --hard-refresh

# Inspect sync history and roll back safely to a prior revision ID
argocd app history <APP_NAME>
argocd app rollback <APP_NAME> <REVISION_ID>

# Common root causes for stuck Progressing / Degraded:
# 1. Missing PodDisruptionBudget / unschedulable GPU taint
# 2. Failed SecretProviderClass CSI mount (Workload Identity federated credential mismatch)
# 3. Invalid CRD schema or webhook rejection (Kyverno image signature failure)
```

## Interview Guardrail Questions
1. **Q:** Why use an `AppProject` in Argo CD?
   - **A:** Restricts which source Git repositories, target clusters, namespaces, and cluster-scoped resources a team can deploy — enforcing multi-tenant least privilege.
2. **Q:** Why enable `ServerSideApply=true`?
   - **A:** Avoids the 262 KB `kubectl.kubernetes.io/last-applied-configuration` annotation limit on large CRDs and improves field-ownership conflict resolution.
3. **Q:** Should `prune: true` and `selfHeal: true` always be on in Production?
   - **A:** Yes when Git is the single source of truth — **paired with PR branch protection**, `ignoreDifferences` for HPA-managed `replicas`, and `CreateNamespace=false` if namespaces are Terraform-managed.

## Official References
- Argo CD Documentation: https://argo-cd.readthedocs.io/en/stable/
- ApplicationSet Matrix Generator: https://argo-cd.readthedocs.io/en/stable/operator-manual/applicationset/Generators-Matrix/
