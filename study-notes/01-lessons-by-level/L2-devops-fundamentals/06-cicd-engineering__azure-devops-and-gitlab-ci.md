# Azure DevOps Pipelines & GitLab CI — Multi-Platform CI/CD Comparison

> **Level 2–3 · Module 06.2** · Prerequisites: [`level-1-foundations`](../level-1-foundations/01-git-and-github-from-zero.md), [`06-cicd-engineering/README.md`](./README.md).
> **Goal:** Translate core CI/CD patterns (passwordless OIDC, caching, security scanning, environments, approvals, GitOps handoff) fluently across **GitHub Actions**, **Azure DevOps**, **GitLab CI**, and **Jenkins**.

---

## 1. Side-by-Side Platform Translation Table

| Concept | Jenkins | GitHub Actions | Azure DevOps Pipelines | GitLab CI/CD |
| :--- | :--- | :--- | :--- | :--- |
| **Config file** | `Jenkinsfile` (Groovy) | `.github/workflows/*.yml` | `azure-pipelines.yml` | `.gitlab-ci.yml` |
| **Hierarchy** | Stages → Steps | Jobs → Steps | Stages → Jobs → Steps | Stages → Jobs → Script |
| **Reusable logic** | Shared Libraries | Reusable Workflows / Composite Actions | YAML `templates/` | `include:` / CI/CD Components |
| **Passwordless cloud auth** | Managed Identity / OIDC plugin | OIDC (`id-token: write`) | **Workload Identity Federation** Service Connection | OIDC `id_tokens:` |
| **Prod approvals** | `input` step (ties up agent!) | Environment Protection Rules | Environment Checks & Approvals | Protected Environments / manual jobs |
| **Secrets store** | Jenkins Credentials / Vault | GitHub Env Secrets / Key Vault | Variable Groups linked to Azure Key Vault | Protected Masked CI Variables / Vault |
| **Self-hosted runners** | Jenkins Agents (AKS/VM) | Actions Runner Controller (ARC) | Self-hosted Agent Pools / Managed DevOps Pools | GitLab Runner (Kubernetes executor) |

---

## 2. Production Azure DevOps YAML Example (Build → Trivy Scan → Push → Approval Gate)

```yaml
trigger:
  branches:
    include: [main]

pool:
  vmImage: ubuntu-latest

variables:
  acrName: mycorp.azurecr.io
  imageRepo: billing-api
  imageTag: $(Build.SourceVersion)

stages:
  - stage: BuildAndScan
    displayName: Build, Test & Security Scan
    jobs:
      - job: Build
        steps:
          - checkout: self
            fetchDepth: 1

          - task: Docker@2
            displayName: Build container image
            inputs:
              command: build
              repository: $(acrName)/$(imageRepo)
              dockerfile: Dockerfile
              tags: $(imageTag)

          - script: |
              curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin
              trivy image --ignore-unfixed --severity HIGH,CRITICAL --exit-code 1 \
                $(acrName)/$(imageRepo):$(imageTag)
            displayName: Trivy container vulnerability gate

          - task: AzureCLI@2
            displayName: Push image to ACR via Workload Identity Federation
            inputs:
              azureSubscription: az-workload-id-prod   # Zero client secrets!
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: |
                az acr login --name mycorp
                docker push $(acrName)/$(imageRepo):$(imageTag)

  - stage: PromoteProd
    displayName: Promote GitOps Tag (Approval Gated)
    dependsOn: BuildAndScan
    jobs:
      - deployment: UpdateGitOps
        environment: production   # Enforces manual approval + branch checks
        strategy:
          runOnce:
            deploy:
              steps:
                - script: |
                    echo "Bump image tag $(imageTag) via PR to gitops-config repo for Argo CD sync"
```

---

## 3. Production GitLab CI Example (OIDC + Rules + Manual Prod Gate)

```yaml
stages: [test, build, scan, deploy]

variables:
  IMAGE: $CI_REGISTRY_IMAGE/billing-api:$CI_COMMIT_SHORT_SHA

unit_test:
  stage: test
  image: node:22-alpine
  cache:
    key: ${CI_COMMIT_REF_SLUG}
    paths: [.npm/]
  script:
    - npm ci --cache .npm --prefer-offline
    - npm test

container_scan:
  stage: scan
  image:
    name: aquasec/trivy:latest
    entrypoint: [""]
  script:
    - trivy image --ignore-unfixed --severity CRITICAL,HIGH --exit-code 1 "$IMAGE"
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event" || $CI_COMMIT_BRANCH == "main"'

deploy_prod:
  stage: deploy
  environment:
    name: production
    url: https://api.example.com
  when: manual
  allow_failure: false
  id_tokens:
    AZURE_ID_TOKEN:
      aud: api://AzureADTokenExchange
  script:
    - echo "Authenticate passwordlessly using $AZURE_ID_TOKEN and open/sync GitOps release"
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'
```

---

## 4. Common Troubleshooting & Security Mistakes

| Failure / Anti-Pattern | Cause | Fix |
| :--- | :--- | :--- |
| Azure DevOps service connection expires every 1–2 years | Legacy Client Secret service principal instead of WIF | Migrate to **Workload Identity Federation** (zero expiring secrets!) |
| Pipeline runs prod deploy on feature branch PR | Missing `rules:` / `condition:` branch guard | Protect `main` + enforce Environment Approval checks on `production` |
| Secrets printed in CI build logs | Echoing decoded vars or running `set -x` around secrets | Mark vars secret/masked, disable `set -x` around token steps, scan logs |
| Slow 8-minute installs on every PR | No dependency caching or rebuilding identical stages | Cache `.npm/`, `~/.m2/`, `~/.cache/pip`, and Docker BuildKit layers |
| `trivy image` fails forever on unpatched base OS CVE | Omitted `--ignore-unfixed` without VEX waiver process | Add `--ignore-unfixed` on PR gate + schedule nightly rescans with SLA tracking |

---

## 5. Practical Self-Check Exercises
1. **Exercise 1:** Take an existing `Jenkinsfile` stage (Maven build + SonarQube + Docker push) and sketch its exact YAML equivalent in **Azure DevOps** or **GitLab CI**.
2. **Exercise 2:** Explain why **Azure DevOps Workload Identity Federation** and **GitHub Actions OIDC** beat long-lived Service Principal client secrets for regulated HIPAA/SOC 2 teams.
3. **Exercise 3:** Identify the security bug if a GitLab CI job exposes `AZURE_ID_TOKEN` to untrusted fork Merge Requests. How do **Protected Environments** prevent it?

## 6. Official References
- Azure Pipelines YAML Schema: https://learn.microsoft.com/en-us/azure/devops/pipelines/yaml-schema/
- Azure DevOps Workload Identity Federation: https://learn.microsoft.com/en-us/azure/devops/pipelines/library/connect-to-azure
- GitLab CI/CD YAML Reference: https://docs.gitlab.com/ee/ci/yaml/
- GitLab OpenID Connect (OIDC) with Azure: https://docs.gitlab.com/ee/ci/cloud_services/azure/
