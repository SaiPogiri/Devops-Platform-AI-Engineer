# FastAPI AI Agent — Production AKS Manifests & Gateway API

> **Security Posture:** Non-root UID `10001`, `readOnlyRootFilesystem: true`, dropped Linux capabilities (`ALL`), `seccompProfile: RuntimeDefault`, **Microsoft Entra Workload Identity**, **Azure Key Vault Secrets Store CSI Driver**, HPA, PDB, and **Kubernetes Gateway API** (`HTTPRoute`) pattern.

## Files in This Folder
- [`aks-production-troubleshooting.md`](./aks-production-troubleshooting.md) — Production troubleshooting runbook
- [`fastapi-ai-agent-manifests.yaml`](./fastapi-ai-agent-manifests.yaml) — Complete `ServiceAccount`, `SecretProviderClass`, `Deployment`, `Service`, `HPA`, `PodDisruptionBudget`, and `HTTPRoute`

## Key Modernization Notes (2026)
- **Workload Identity** (`azure.workload.identity/use: "true"`) replaces deprecated `aad-pod-identity`.
- **Gateway API (`gateway.networking.k8s.io/v1`)** is the evolving standard for multi-team traffic routing over legacy Ingress annotations.
- **Pod Security Standards (Restricted)** + Kyverno/OPA Gatekeeper replace removed `PodSecurityPolicy` (removed in K8s 1.25).
- Always pair `readOnlyRootFilesystem: true` with an `emptyDir` mounted at `/tmp` so Python/FastAPI temporary files still work.

## Official References
- Kubernetes Pod Security Standards: https://kubernetes.io/docs/concepts/security/pod-security-standards/
- Kubernetes Gateway API: https://gateway-api.sigs.k8s.io/
- AKS Secrets Store CSI Driver: https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-driver
