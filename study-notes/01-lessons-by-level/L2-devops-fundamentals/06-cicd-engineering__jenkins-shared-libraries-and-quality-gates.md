# Jenkins Shared Libraries, Multi-Stack CI & DevSecOps Quality Gates

> **Level 3–4 · Prerequisites:** Git, Docker, CI/CD basics (`06-cicd-engineering/`) · **Estimated Time:** 36 minutes
>
> **Resume Alignment:** Supports interviews on automating **Maven (Java)**, **npm (Node/UI)**, **MSBuild (.NET)**, and **Python** pipelines with **Jenkins Shared Libraries**, enforcing **SonarQube, Fortify, and Black Duck** gates, and safely migrating legacy Jenkins jobs to **GitHub Actions** or **Azure DevOps**.

## Learning Objectives
1. Explain how **Jenkins Shared Libraries** eliminate copy-pasted `Jenkinsfile` sprawl across **100+ microservices**.
2. Architect a single parameterized pipeline stage flow covering **Build → Unit Test → SAST/SCA → Image Build/Sign → GitOps Bump**.
3. Tune **SonarQube, Fortify, and Black Duck** quality gates so security stays strict **without blocking weekly releases unnecessarily**.
4. Plan an incremental **Jenkins → GitHub Actions / Azure DevOps** migration with zero delivery freeze.

## 1. Why Shared Libraries Matter at 100+ Microservices
Without a Shared Library, 100 repos contain 100 diverging `Jenkinsfile` copies. Fixing one Trivy flag, registry login, or Slack alert requires **100 pull requests**. With a versioned Shared Library (`@Library('platform-ci@v2.4.0') _`), each app repo holds a **5–15 line declarative config** while the platform team versions and tests pipeline logic centrally.

```mermaid
flowchart LR
    App[Microservice Repo<br/>Jenkinsfile: 8 lines] --> Lib[Shared Library Git Repo<br/>vars/ · src/ · resources/]
    Lib --> Build[Build & Unit Test<br/>Maven / npm / MSBuild / Python]
    Build --> Gates[Parallel Security Gates<br/>SonarQube · Fortify · Black Duck]
    Gates --> Img[Docker Build + Trivy + Cosign<br/>Push Immutable Digest to ACR]
    Img --> GitOps[Update GitOps Repo Tag<br/>Argo CD Syncs Dev/QA/Prod]
```

## 2. Multi-Stack Shared Library Pattern (`vars/standardPipeline.groovy`)

```groovy
// Minimal Jenkinsfile inside each microservice repository
@Library('platform-ci@v2.4.0') _

standardPipeline(
  stack: 'maven',                // maven | npm | msbuild | python
  imageName: 'claims-service',
  sonarProjectKey: 'claims-svc',
  enableFortify: true
)
```

```groovy
// Excerpt inside platform-ci/vars/standardPipeline.groovy
def call(Map cfg = [:]) {
  pipeline {
    agent { label cfg.stack == 'msbuild' ? 'windows-build' : 'linux-aks-agent' }
    options {
      timeout(time: 30, unit: 'MINUTES')
      buildDiscarder(logRotator(numToKeepStr: '20'))
      disableConcurrentBuilds(abortPrevious: true)
    }
    stages {
      stage('Build & Test') {
        steps {
          script {
            switch (cfg.stack) {
              case 'maven':   sh 'mvn -B clean verify'; break
              case 'npm':     sh 'npm ci && npm test'; break
              case 'msbuild': bat 'dotnet test --configuration Release'; break
              case 'python':  sh 'pip install -r requirements.txt && pytest -q'; break
              default: error("Unsupported stack: ${cfg.stack}")
            }
          }
        }
      }
      stage('Security Gates') {
        parallel {
          stage('SonarQube') {
            steps {
              withSonarQubeEnv('corp-sonar') {
                sh 'sonar-scanner -Dsonar.projectKey=${sonarProjectKey}'
              }
              timeout(time: 5, unit: 'MINUTES') {
                waitForQualityGate abortPipeline: true
              }
            }
          }
          stage('Black Duck SCA') {
            steps {
              withCredentials([string(credentialsId: 'bd-api-token', variable: 'BD_TOKEN')]) {
                sh 'bash detect.sh --blackduck.url=$BD_URL --blackduck.api.token=$BD_TOKEN --detect.policy.check.fail.on.severities=CRITICAL'
              }
            }
          }
        }
      }
    }
    post {
      always { cleanWs() }
    }
  }
}
```

> **Security Rule:** Pin Shared Library tags (`@v2.4.0`), never `@main`, so an accidental commit cannot break or compromise 100 microservice builds simultaneously. Always pass tokens via Jenkins credentials bindings (`withCredentials`) — never echo env vars!

## 3. Tuning SonarQube, Fortify & Black Duck Without Breaking Releases
| Tool | Primary Job | Smart Gate Strategy |
| :--- | :--- | :--- |
| **SonarQube** | Code quality, bugs, hotspots, test coverage | Enforce **"Clean as You Code"** (new code coverage ≥ 80%, 0 new Blocker/Critical bugs) instead of blocking deploys on 5-year-old legacy debt. |
| **Fortify (SAST)** | Deep static taint analysis (SQLi, XSS, crypto misuse) | Run fast PR delta checks on changed files; full deep scans nightly/release branch; track **time-boxed waivers** for verified false positives. |
| **Black Duck (SCA)** | Open-source dependency CVEs + license compliance | Fail builds on **CRITICAL/HIGH exploitable CVEs with fixed versions** and forbidden copyleft licenses (`GPL` in proprietary code if restricted). |

## 4. Safe Jenkins → GitHub Actions / Azure DevOps Migration Strategy
1. **Never rewrite 100 pipelines at once.** Extract common shell logic out of Groovy into **plain CLI scripts / container steps** first so it works identically in Jenkins, GitHub Actions, and Azure DevOps!
2. **Start with pilot repos** (low-risk internal services), convert to **reusable workflows** (`workflow_call` in GitHub Actions or YAML templates in Azure DevOps) with **OIDC passwordless auth**.
3. **Run shadow builds in parallel** for 1–2 sprints comparing artifact digests, scan reports, and build duration before turning off the legacy Jenkins job.
4. **Replace static Jenkins agent VMs** with ephemeral container/runner scale sets so every build starts clean with zero cross-job cache pollution or stale credentials.

## 5. Common Mistakes & Troubleshooting Matrix

| Symptom | Likely Root Cause | Fix |
| :--- | :--- | :--- |
| `waitForQualityGate` hangs until timeout | SonarQube webhook cannot reach Jenkins controller (firewall/DNS/TLS) | Verify webhook URL, HTTP `200` delivery logs in SonarQube Admin, and keep `timeout(5)` guardrail. |
| Slow 25-min builds on ephemeral agents | Re-downloading Maven `.m2` / `npm` cache from scratch every run | Mount read-only/scoped build cache or use Azure Artifacts / Nexus mirror inside VNet. |
| False-positive build failures stalling Friday releases | Blocking on legacy CVEs with **no patch available** | Enforce severity + **fix-available** filter plus time-boxed security exception approved by AppSec (never disable the gate silently!). |
| Groovy `NotSerializableException` | Holding non-serializable objects (like regex `Matcher` or HTTP clients) across CPS pipeline steps | Annotate pure helper methods with `@NonCPS` or move logic into standalone Python/Bash scripts. |
| Plugin upgrades break Jenkins unexpectedly | Unpinned plugins & mutable static controller VM | Run **JCasC** (Jenkins Configuration as Code), test upgrades on staging controller first, and back up `JENKINS_HOME`. |

## 6. Practical Self-Check Exercises
1. **Shared Library Refactor:** You find 40 repos with identical 180-line `Jenkinsfile` files. Explain in 4 bullet points how you migrate them to `@Library('platform-ci@v1.0.0') _` without breaking teams mid-sprint.
2. **Quality Gate Debate:** A developer asks you to bypass Black Duck for a `CRITICAL` CVE because *"we release in 2 hours."* Describe your exact escalation path (fixability check, exploitability/reachability, time-boxed AppSec waiver, ticket + SLA).
3. **Webhook Timeout Triage:** `waitForQualityGate` times out after 5 minutes even though the SonarQube UI shows the analysis finished in 45 seconds. List the 3 network/config checks you run first.
4. **Parallelism Math:** A sequential pipeline runs Build (4m) + SonarQube (3m) + Fortify (6m) + Black Duck (4m) = 17m. How fast does it finish if the 3 security stages run in `parallel`, and what agent capacity trade-off do you watch?

## 7. Official References
- Jenkins Shared Libraries Docs: https://www.jenkins.io/doc/book/pipeline/shared-libraries/
- Jenkins Pipeline Syntax & Best Practices: https://www.jenkins.io/doc/book/pipeline/syntax/
- SonarQube Quality Gates & Clean as You Code: https://docs.sonarsource.com/sonarqube-server/latest/
- GitHub Actions Reusable Workflows: https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows
- Azure DevOps YAML Templates: https://learn.microsoft.com/en-us/azure/devops/pipelines/process/templates
