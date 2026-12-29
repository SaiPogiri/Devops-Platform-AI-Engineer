# Azure DevOps Pipelines & GitLab CI/CD Essentials

> **Level 2–3 · Prerequisites:** `06-cicd-engineering/README.md` · **Estimated Time:** 14 minutes

## 1. Azure DevOps YAML Pattern (Passwordless Workload Identity)
```yaml
trigger:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-latest

stages:
  - stage: BuildAndScan
    jobs:
      - job: Build
        steps:
          - task: Maven@4
            inputs:
              mavenPomFile: pom.xml
              goals: clean verify
          - script: trivy fs --scanners vuln,misconfig --severity HIGH,CRITICAL .
            displayName: Trivy Security Scan

  - stage: DeployDev
    dependsOn: BuildAndScan
    jobs:
      - deployment: AksDeploy
        environment: dev
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureCLI@2
                  inputs:
                    azureSubscription: '<WORKLOAD_IDENTITY_SERVICE_CONNECTION>'
                    scriptType: bash
                    scriptLocation: inlineScript
                    inlineScript: |
                      echo "Triggering GitOps image tag promotion (no static secrets!)"
```

## 2. GitLab CI/CD Pattern (`.gitlab-ci.yml`)
```yaml
stages:
  - test
  - scan
  - build

unit_test:
  stage: test
  image: maven:3.9-eclipse-temurin-21
  script:
    - mvn -B test

trivy_iac_scan:
  stage: scan
  image:
    name: aquasec/trivy:latest
    entrypoint: [""]
  script:
    - trivy config --severity HIGH,CRITICAL .
```

## 3. Key Portability Insight
All four CI platforms (**Jenkins, GitHub Actions, Azure DevOps, GitLab CI**) share the exact same engineering design principles:
1. Build once, promote immutable digest across environments.
2. Fail fast with parallel unit tests + SAST/SCA/IaC scans.
3. Use **OIDC / Workload Identity Federation** — zero long-lived cloud secrets.
4. Separate CI artifact creation from CD cluster reconciliation (GitOps / Argo CD).

## Official References
- Azure Pipelines YAML Schema: https://learn.microsoft.com/en-us/azure/devops/pipelines/yaml-schema/
- GitLab CI/CD Documentation: https://docs.gitlab.com/ci/
