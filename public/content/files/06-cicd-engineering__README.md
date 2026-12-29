# Jenkins, GitHub Actions & CI/CD Engineering

> **Resume Alignment:** Covers Wipro production pipelines for **Java 21 / Maven**, **npm**, **MSBuild (.NET)**, and **Python** microservices with **SonarQube**, **Fortify**, **Black Duck**, **Trivy**, **ACR**, and GitOps tag promotion to **Argo CD**.

## Companion Files
- [`Jenkinsfile.java21-gitops`](./Jenkinsfile.java21-gitops) — Declarative Jenkins pipeline with parallel security gates (SonarQube, Fortify, Black Duck), Docker build, Trivy scan, ACR push, and Argo CD GitOps repo bump.
- [`jenkins-shared-lib-example.groovy`](./jenkins-shared-lib-example.groovy) — Reusable Jenkins Shared Library pattern (`vars/standardMicroservicePipeline.groovy`) to eliminate copy-paste across 100+ microservices.
- For passwordless **GitHub Actions OIDC + Trivy + SBOM + Cosign**, see [`../08-devsecops-and-security/github-actions-supply-chain-oidc.yml`](../08-devsecops-and-security/github-actions-supply-chain-oidc.yml).

## Pipeline Architecture Flow

```mermaid
flowchart LR
    Git[PR / Merge to main] --> Build[Maven Java 21 Build & Unit Tests]
    Build --> G1[SonarQube SAST]
    Build --> G2[Fortify Security Gate]
    Build --> G3[Black Duck SCA]
    G1 --> Img[Docker Build & ACR Push]
    G2 --> Img
    G3 --> Img
    Img --> Trivy[Trivy Image + SBOM Gate]
    Trivy --> GitOps[Update Kustomize/Helm Tag in GitOps Repo]
    GitOps --> Argo[Argo CD Automated Sync & Rollback]
```

## CI/CD Comparison (Interview Ready)

| Capability | Jenkins | GitHub Actions | Azure DevOps |
| :--- | :--- | :--- | :--- |
| **Strength** | Mature self-hosted enterprise control & Shared Libraries | Tight GitHub PR/OIDC security & huge Marketplace | Deep Azure RBAC, Boards, and Environments |
| **Reusability** | Shared Libraries (`vars/*.groovy`) | Reusable Workflows & Composite Actions | YAML Templates |
| **Secrets / Auth** | Credentials Store / Workload Identity agents | Federated OIDC (`id-token: write`, zero secrets) | Workload Identity Federation Service Connections |
| **Maintenance** | You patch controllers, agents & plugins | Fully managed SaaS runners (or ARC self-hosted) | Managed or self-hosted agents |

## High-Signal Interview Questions
1. **Q:** Why push image tag updates to a separate GitOps repo instead of running `kubectl apply` inside Jenkins?
   - **A:** Decouples CI (build/scan) from CD (cluster mutation), eliminates cluster-admin kubeconfigs inside CI, creates an immutable Git audit trail, and lets Argo CD detect drift and self-heal.
2. **Q:** How do you keep pipelines fast across 100+ microservices?
   - **A:** Run SAST/SCA gates in `parallel`, cache Maven/npm dependencies, use multi-stage Docker builds, and centralize pipeline logic inside a versioned Jenkins Shared Library.
3. **Q:** How do you prevent infinite commit loops when CI commits the new tag back to Git?
   - **A:** Use a dedicated GitOps config repository (preferred) or include `[skip ci]` with branch-filter exclusions.

## Official References
- Jenkins Declarative Pipeline Syntax: https://www.jenkins.io/doc/book/pipeline/syntax/
- Jenkins Shared Libraries: https://www.jenkins.io/doc/book/pipeline/shared-libraries/
- GitHub Actions Docs: https://docs.github.com/en/actions
