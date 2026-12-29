# Knowledge-Check Quizzes & Answer Keys (L0–L6)

> Auto-generated from `src/data/universityCatalog.ts` (**46 questions** covering Levels L0 through L6). Attempt each question before reading the answer key.

---

## q-l0-ram-disk — L0 · Multiple Choice · IT Fundamentals

**Question:** If a server suddenly loses power, which data is cleared immediately?

1. Files saved on an SSD disk
2. Variables held temporarily in RAM
3. Records committed to a database disk
4. Backups stored in cloud storage

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Variables held temporarily in RAM

**Explanation:** RAM is fast temporary memory cleared whenever power stops. SSDs and database storage keep data permanently across reboots.

**Linked Lesson ID:** `level-0-it-fundamentals__01-computers-os-and-apps`

</details>

---

## q-l1-http-401-403 — L1 · Scenario · Networking & HTTP

**Question:** A user logs in successfully with a valid token, then calls an admin API and gets denied. Which HTTP status code should the API return?

1. 401 Unauthorized
2. 403 Forbidden
3. 404 Not Found
4. 502 Bad Gateway

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** 403 Forbidden

**Explanation:** 401 means "who are you?" (missing/invalid token). 403 means you are authenticated, but you lack permission for that action.

**Linked Lesson ID:** `level-1-foundations__02-networking-dns-http-tcp-ssh`

</details>

---

## q-l1-yaml-error — L1 · Find the Error · YAML Basics

**Question:** Why does a Kubernetes YAML manifest frequently fail to parse after editing in a basic editor?

1. YAML requires semicolons at line ends
2. Tabs were mixed with spaces for indentation
3. Strings must always be wrapped in parentheses
4. YAML does not allow lists

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Tabs were mixed with spaces for indentation

**Explanation:** YAML relies strictly on spaces for indentation. Mixing tabs and spaces causes immediate parser failures.

**Linked Lesson ID:** `level-1-foundations__03-json-yaml-sql-basics`

</details>

---

## q-l2-docker-cache — L2 · Find the Error · Docker

**Question:** A team complains that changing 1 line of Python code triggers a slow 4-minute pip reinstall in Docker. What fixes it?

1. Use --no-cache on every docker build
2. Copy requirements.txt and run pip install BEFORE copying the rest of the source code
3. Run the container as root
4. Switch from python:3.12-slim to ubuntu:latest

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Copy requirements.txt and run pip install BEFORE copying the rest of the source code

**Explanation:** Placing dependency installation before COPY . . lets Docker reuse the cached dependency layer whenever only app code changes.

**Linked Lesson ID:** `04-kubernetes-and-containers__docker-from-zero-to-production`

</details>

---

## q-l3-gitops-ssa — L3 · Architecture · Argo CD GitOps

**Question:** Why do teams enable ServerSideApply=true in Argo CD ApplicationSets?

1. To skip Git history completely
2. To bypass the 262 KB last-applied-configuration annotation limit on large CRDs
3. To disable RBAC checks inside Kubernetes
4. To allow developers to edit Prod manually without drift

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** To bypass the 262 KB last-applied-configuration annotation limit on large CRDs

**Explanation:** Server-Side Apply tracks field ownership directly on the API server, avoiding client-side annotation size limits on CRDs like Prometheus or Kyverno.

**Linked Lesson ID:** `07-gitops-and-argocd__README`

</details>

---

## q-l4-trivy-tfsec — L4 · Command · DevSecOps

**Question:** Which command replaces the deprecated standalone tfsec scanner for Terraform IaC security checks?

1. trivy config ./terraform
2. docker scan --tf ./terraform
3. kubectl audit ./terraform
4. helm lint ./terraform

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** trivy config ./terraform

**Explanation:** tfsec was merged into Aqua Security Trivy. Use `trivy config` (or Checkov) to scan Terraform/Kubernetes misconfigurations.

**Linked Lesson ID:** `08-devsecops-and-security__README`

</details>

---

## q-l4-apim-cache — L4 · Scenario · Azure APIM AI Gateway

**Question:** When is Redis semantic caching UNSAFE to enable inside a US Healthcare (HIPAA) AI Gateway?

1. For public clinic opening-hours FAQs
2. For member-specific prompts containing Protected Health Information (PHI)
3. When paired with TLS 1.2+
4. When using Managed Identity

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** For member-specific prompts containing Protected Health Information (PHI)

**Explanation:** Semantic similarity could match Patient B’s question to Patient A’s cached answer. Disable semantic caching on PHI-bearing routes!

**Linked Lesson ID:** `10-api-management-and-microservices__README`

</details>

---

## q-l5-linux-command — L5 · Command · Linux Troubleshooting

**Question:** A Linux server reports "No space left on device", yet `df -h` shows only 40% disk usage. Which command checks inode exhaustion immediately?

1. free -h
2. df -i
3. ss -tulnp
4. uptime

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** df -i

**Explanation:** Millions of tiny files can exhaust filesystem inodes even when disk gigabytes remain free. `df -i` reveals inode utilization.

**Linked Lesson ID:** `01-linux-and-os__README`

</details>

---

## q-l3-terraform-ansible — L3 · Architecture · IaC & Config Mgmt

**Question:** How do Terraform and Ansible differ in a production enterprise platform?

1. Ansible tracks cloud state files while Terraform patches Ubuntu packages
2. Terraform provisions immutable cloud infrastructure using state; Ansible configures OS/services over SSH/WinRM idempotently
3. They are identical tools with different YAML syntax
4. Neither supports dry-run validation

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Terraform provisions immutable cloud infrastructure using state; Ansible configures OS/services over SSH/WinRM idempotently

**Explanation:** Use Terraform for provisioning cloud resources (VNets, AKS, Key Vault) and Ansible for agentless day-2 OS/service configuration.

**Linked Lesson ID:** `05-infrastructure-as-code__ansible-fundamentals`

</details>

---

## q-l3-private-endpoint — L3 · Architecture · Azure Networking

**Question:** What is the key security advantage of an Azure Private Endpoint over a Service Endpoint?

1. It eliminates DNS completely
2. It assigns a private VNet IP to the PaaS resource so public network access can be disabled entirely
3. It is free and unlimited across all regions
4. It replaces TLS encryption

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** It assigns a private VNet IP to the PaaS resource so public network access can be disabled entirely

**Explanation:** Private Endpoints bring PaaS resources into your VNet with a private IP, enabling public_network_access_enabled = false for HIPAA zero-trust isolation.

**Linked Lesson ID:** `02-networking__README`

</details>

---

## q-l4-jwt-aud — L4 · Scenario · IAM & OAuth2

**Question:** What security risk arises if an API validates a JWT signature and expiry (`exp`) but skips checking the `aud` (audience) claim?

1. Tokens expire too fast
2. A valid token issued for a different API in the same tenant could be replayed against this API
3. TLS stops working
4. Users cannot log in via MFA

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** A valid token issued for a different API in the same tenant could be replayed against this API

**Explanation:** Validating `aud` ensures the token was explicitly minted for your API and prevents cross-service token replay attacks.

**Linked Lesson ID:** `09-identity-and-access-management__README`

</details>

---

## q-l4-sre-budget — L4 · Scenario · SRE & Error Budgets

**Question:** Approximately how much allowed downtime exists in a 30-day rolling error budget for a 99.9% SLO?

1. ~4.3 minutes
2. ~43.2 minutes
3. ~7.2 hours
4. 0 minutes

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** ~43.2 minutes

**Explanation:** 0.1% of 30 days (43,200 minutes) equals 43.2 minutes. When error budget burns quickly, pause risky changes and prioritize reliability.

**Linked Lesson ID:** `11-sre-and-observability__README`

</details>

---

## q-l6-gpu-taints — L6 · Architecture · AI Platform & GPU AKS

**Question:** Why should GPU node pools on AKS be tainted (e.g., `nvidia.com/gpu=true:NoSchedule`) with `min_count = 0` in non-prod?

1. To prevent regular microservices from scheduling on expensive GPUs and avoid paying idle GPU hours
2. To make Kubernetes disable autoscaling
3. To expose GPUs directly to the public internet
4. To bypass container image scanning

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** To prevent regular microservices from scheduling on expensive GPUs and avoid paying idle GPU hours

**Explanation:** Taints reserve expensive GPUs exclusively for AI pods with matching tolerations, and min_count = 0 cuts idle spend to zero.

**Linked Lesson ID:** `13-ai-platform-genai-mlops__README`

</details>

---

## q-l6-ebpf-cilium — L6 · Multiple Choice · Future Tech / eBPF

**Question:** What problem does Cilium powered by eBPF solve in large Kubernetes clusters?

1. Replaces Git as version control
2. Replaces slow legacy iptables rules with fast programmable Linux kernel networking, security, and observability
3. Replaces container registries like ACR
4. Removes the need for TLS certificates

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Replaces slow legacy iptables rules with fast programmable Linux kernel networking, security, and observability

**Explanation:** eBPF runs safe verified programs directly in the Linux kernel, scaling service routing and network policy enforcement far beyond iptables.

**Linked Lesson ID:** `21-career-growth-and-future-tech__README`

</details>

---

## q-l4-pss-restricted — L4 · Multiple Choice · Pod Security Standards

**Question:** Which setting is required by the Kubernetes Pod Security Standards `restricted` profile (beyond `baseline`)?

1. hostNetwork: true
2. runAsNonRoot: true and capabilities.drop: ["ALL"]
3. privileged: true
4. automountServiceAccountToken: true

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** runAsNonRoot: true and capabilities.drop: ["ALL"]

**Explanation:** The `restricted` profile enforces `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]`, and `seccompProfile.type: RuntimeDefault` or `Localhost`.

**Linked Lesson ID:** `23-policy-and-governance-university__01-governance-model-and-kubernetes-native-controls`

</details>

---

## q-l4-netpol-dns — L4 · Find the Error · NetworkPolicy

**Question:** After applying a default-deny egress `NetworkPolicy` to a namespace, all microservices fail HTTPS calls to external APIs and internal Services with DNS timeouts. What is missing?

1. An Ingress rule for port 22
2. An Egress rule allowing UDP/TCP port 53 to kube-dns in kube-system
3. Disabling TLS verification
4. Setting replicas to 0

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** An Egress rule allowing UDP/TCP port 53 to kube-dns in kube-system

**Explanation:** Default-deny egress blocks CoreDNS lookups too. Explicitly allow UDP and TCP port 53 to the `kube-system` / `kube-dns` pods using a combined AND selector.

**Linked Lesson ID:** `23-policy-and-governance-university__01-governance-model-and-kubernetes-native-controls`

</details>

---

## q-l4-gatekeeper-rollout — L4 · Scenario · OPA Gatekeeper

**Question:** You want to introduce a new Gatekeeper Constraint across 100 production microservices without breaking existing deployments overnight. Which `enforcementAction` do you start with?

1. deny
2. dryrun (or audit), then warn, then deny
3. delete
4. ignore

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** dryrun (or audit), then warn, then deny

**Explanation:** Safe policy rollout always progresses from `dryrun`/`Audit` (collect violation reports) → `warn` (surface warnings to devs) → `deny`/`Enforce` wave by wave.

**Linked Lesson ID:** `23-policy-and-governance-university__02-admission-opa-gatekeeper-and-kyverno`

</details>

---

## q-l4-kyverno-argocd — L4 · Architecture · Kyverno & GitOps

**Question:** What side effect can occur if a Kyverno `mutate` policy injects fields into a Deployment managed by Argo CD?

1. Pods automatically stop using DNS
2. Argo CD reports perpetual OutOfSync drift between Git and live state
3. Git commits are automatically rewritten
4. Container images are deleted from ACR

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Argo CD reports perpetual OutOfSync drift between Git and live state

**Explanation:** If live objects contain fields mutated by admission webhooks that do not exist in Git, Argo CD flags `OutOfSync`. Prefer preventive `validate` checks or configure targeted `ignoreDifferences`.

**Linked Lesson ID:** `24-production-engineering-scenarios__02-iac-security-data-and-gitops-incidents`

</details>

---

## q-l4-azure-policy-effect — L4 · Multiple Choice · Azure Policy

**Question:** Which Azure Policy effect is classified as a Corrective (remediation) control rather than Preventive or Detective?

1. Deny
2. Audit
3. DeployIfNotExists / Modify
4. Disabled

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** DeployIfNotExists / Modify

**Explanation:** `Deny` is Preventive, `Audit` is Detective, and `DeployIfNotExists`/`Modify` automatically remediate resources (e.g., attaching diagnostic settings) using a Managed Identity.

**Linked Lesson ID:** `23-policy-and-governance-university__03-cloud-and-iac-policy-as-code`

</details>

---

## q-l4-aws-scp — L4 · Scenario · AWS Organizations SCP

**Question:** An IAM user in an AWS member account has `AdministratorAccess`, yet gets `AccessDenied` when launching EC2 in `ap-southeast-2`. What is the most likely cause?

1. AWS IAM cannot launch EC2
2. An Organization Service Control Policy (SCP) restricts approved regions
3. EC2 does not support SSH in that region
4. CloudTrail blocked the request

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** An Organization Service Control Policy (SCP) restricts approved regions

**Explanation:** SCPs act as maximum permission boundaries. Effective permission is the intersection of SCP ∩ IAM Identity Policy ∩ Resource Policy.

**Linked Lesson ID:** `23-policy-and-governance-university__03-cloud-and-iac-policy-as-code`

</details>

---

## q-l4-pending-free-cpu — L4 · Scenario · Kubernetes Troubleshooting

**Question:** A cluster dashboard shows only 30% actual CPU usage, yet 15 new Pods remain stuck `Pending`. What should you check first?

1. Whether GitHub is down
2. Pod `Events` and node `Allocated resources` (requests vs actual usage, quota, taints/tolerations, AZ-locked PVCs)
3. Whether Docker Desktop is installed
4. Whether CSS minified cleanly

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Pod `Events` and node `Allocated resources` (requests vs actual usage, quota, taints/tolerations, AZ-locked PVCs)

**Explanation:** The Kubernetes scheduler evaluates resource **requests**, not live usage, plus ResourceQuota, taints/tolerations, affinity, and PVC zone constraints.

**Linked Lesson ID:** `24-production-engineering-scenarios__01-k8s-and-platform-incidents`

</details>

---

## q-l5-kafka-lag — L5 · Scenario · Kafka Operations

**Question:** A Kafka topic has 6 partitions. Consumer lag is climbing rapidly, so the team scales consumer pods from 6 to 12. Why does lag NOT decrease?

1. Kafka limits pods to 5
2. Only one consumer per group can read a partition at a time — 6 pods sit idle
3. Topics must be deleted after scaling
4. Zookeeper blocks HTTP traffic

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Only one consumer per group can read a partition at a time — 6 pods sit idle

**Explanation:** Consumer-group parallelism is capped by the topic partition count. With 6 partitions, scaling past 6 consumers leaves extra replicas completely idle.

**Linked Lesson ID:** `24-production-engineering-scenarios__02-iac-security-data-and-gitops-incidents`

</details>

---

## q-l5-keycloak-iss — L5 · Scenario · Keycloak → RHBK 26

**Question:** Right after cutting over from Keycloak v14 to RHBK 26, every microservice returns `401 Unauthorized` even for fresh tokens. What is the first JWT claim mismatch to check?

1. sub format
2. iss (issuer) hostname/trailing slash and JWKS kid signing key continuity
3. token font encoding
4. HTTP/2 header casing

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** iss (issuer) hostname/trailing slash and JWKS kid signing key continuity

**Explanation:** APIM and APIs validate exact `iss` match and verify signatures using JWKS `kid`. Any hostname change or missing active signing key triggers immediate 401s.

**Linked Lesson ID:** `10-api-management-and-microservices__zero-downtime-migrations-keycloak-kafka-redis-java`

</details>

---

## q-l5-kraft-quorum — L5 · Architecture · Kafka KRaft Migration

**Question:** During a rolling Kafka ZooKeeper → KRaft broker restart, which check must stay at `0` before restarting the next broker?

1. Total partitions
2. UnderReplicatedPartitions
3. Consumer group count
4. Active client connections

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** UnderReplicatedPartitions

**Explanation:** Rolling the next broker while partitions are still under-replicated risks leaderless/offline partitions and message loss.

**Linked Lesson ID:** `10-api-management-and-microservices__zero-downtime-migrations-keycloak-kafka-redis-java`

</details>

---

## q-l5-kraft-nodes — L5 · Multiple Choice · Kafka KRaft

**Question:** Why must dedicated KRaft controller quorums run an odd number of nodes (e.g., 3 or 5) instead of 2 or 4?

1. Even numbers cost more per hour
2. Raft requires a strict majority (>N/2) to elect a leader and prevent split-brain; adding a 4th node adds no extra fault tolerance over 3
3. Kafka rejects even IP addresses
4. ZooKeeper forbids 4 nodes

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Raft requires a strict majority (>N/2) to elect a leader and prevent split-brain; adding a 4th node adds no extra fault tolerance over 3

**Explanation:** A 3-node quorum tolerates 1 failure (majority = 2); a 4-node quorum also needs 3 nodes alive, tolerating only 1 failure while adding write quorum overhead.

**Linked Lesson ID:** `10-api-management-and-microservices__zero-downtime-migrations-keycloak-kafka-redis-java`

</details>

---

## q-l4-tomcat10-jakarta — L4 · Find the Error · Java 8 → 21 / Tomcat 10

**Question:** A Spring web app upgraded from Tomcat 9 to Tomcat 10 crashes with `NoClassDefFoundError: javax/servlet/http/HttpServlet`. Why?

1. Java 21 deleted HTTP support
2. Tomcat 10 migrated from `javax.*` to `jakarta.*` namespaces
3. Docker disables port 8080
4. AKS blocks Java Servlets

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Tomcat 10 migrated from `javax.*` to `jakarta.*` namespaces

**Explanation:** Tomcat 10+ uses Jakarta EE (`jakarta.servlet.*`). Upgrade Servlet/Spring/Hibernate dependencies coherently (or transform via OpenRewrite/Eclipse Transformer).

**Linked Lesson ID:** `10-api-management-and-microservices__zero-downtime-migrations-keycloak-kafka-redis-java`

</details>

---

## q-l4-jvm-ram-pct — L4 · Command · Java in Containers

**Question:** For a Java 21 service inside a Kubernetes container with `limits.memory: 2Gi`, which JVM flag pattern prevents cgroup OOMKills best?

1. -Xmx2048m
2. -XX:+UseContainerSupport -XX:MaxRAMPercentage=70.0
3. -Xms2048m -Xmx2048m
4. -XX:DisableMemoryLimits

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** -XX:+UseContainerSupport -XX:MaxRAMPercentage=70.0

**Explanation:** Leaving ~25–30% headroom below `limits.memory` gives room for Metaspace, thread stacks, DirectByteBuffers, and GC overhead.

**Linked Lesson ID:** `10-api-management-and-microservices__zero-downtime-migrations-keycloak-kafka-redis-java`

</details>

---

## q-l3-redis-tls-port — L3 · Command · Azure Cache for Redis

**Question:** Which port and mode does Azure Cache for Redis enforce by default for encrypted client traffic?

1. Port 6379 plaintext
2. Port 6380 with TLS
3. Port 5432 with SSL
4. Port 9092 with SASL

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Port 6380 with TLS

**Explanation:** Azure Cache for Redis disables non-TLS port 6379 by default and serves encrypted traffic over TLS port 6380.

**Linked Lesson ID:** `10-api-management-and-microservices__zero-downtime-migrations-keycloak-kafka-redis-java`

</details>

---

## q-l3-jenkins-pin — L3 · Find the Error · Jenkins Shared Libraries

**Question:** What risk comes from using `@Library("platform-ci@main") _` across 100 microservice Jenkinsfiles?

1. Groovy refuses to run on Linux
2. A single untested commit on `main` can immediately break or compromise all 100 builds simultaneously
3. SonarQube skips PR scans
4. Maven disables tests

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** A single untested commit on `main` can immediately break or compromise all 100 builds simultaneously

**Explanation:** Always pin Shared Libraries to immutable release tags (e.g., `@v2.4.0`) and roll upgrades progressively across repos.

**Linked Lesson ID:** `06-cicd-engineering__jenkins-shared-libraries-and-quality-gates`

</details>

---

## q-l4-sonar-webhook — L4 · Scenario · CI/CD Quality Gates

**Question:** SonarQube UI shows a scan completed in 40s, yet Jenkins `waitForQualityGate` hangs until its 5-minute timeout. What is the likeliest cause?

1. The Dockerfile uses Alpine
2. SonarQube cannot deliver its webhook back to Jenkins (firewall/DNS/TLS mismatch)
3. Black Duck deleted the report
4. Maven skipped compilation

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** SonarQube cannot deliver its webhook back to Jenkins (firewall/DNS/TLS mismatch)

**Explanation:** `waitForQualityGate` pauses waiting for SonarQube’s outbound webhook callback. Verify webhook URL, network reachability, and HTTP 200 delivery logs.

**Linked Lesson ID:** `06-cicd-engineering__jenkins-shared-libraries-and-quality-gates`

</details>

---

## q-l2-docker-sigterm — L2 · Find the Error · Docker PID 1

**Question:** Why does a container using shell form `CMD uvicorn app:app` hang 30s and die with exit code `137` during Kubernetes rolling updates?

1. uvicorn ignores HTTP traffic
2. Shell form runs `/bin/sh -c` as PID 1, which swallows `SIGTERM` until Kubernetes sends `SIGKILL`
3. Kubernetes disables graceful shutdown on Python
4. EXPOSE 8080 is missing

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Shell form runs `/bin/sh -c` as PID 1, which swallows `SIGTERM` until Kubernetes sends `SIGKILL`

**Explanation:** Use JSON exec form `CMD ["uvicorn", "app:app", ...]` so your app runs as PID 1 and handles `SIGTERM` cleanly.

**Linked Lesson ID:** `04-kubernetes-and-containers__docker-from-zero-to-production`

</details>

---

## q-l2-docker-secret-rm — L2 · Find the Error · Docker Security

**Question:** A developer adds `COPY .env /app/.env` followed by `RUN rm -f /app/.env` in the next line. Is the secret safe in the pushed image?

1. Yes, rm permanently erases it
2. No — the earlier Docker layer remains immutable inside the image history
3. Only if pushed to ACR
4. Only on Windows containers

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** No — the earlier Docker layer remains immutable inside the image history

**Explanation:** Deleting a file in a later layer only hides it in the final view. Use BuildKit `--mount=type=secret` or runtime Key Vault / CSI instead.

**Linked Lesson ID:** `04-kubernetes-and-containers__docker-from-zero-to-production`

</details>

---

## q-l3-private-dns-link — L3 · Scenario · Azure Private Link

**Question:** From an AKS pod, `nslookup corp-kv.vault.azure.net` returns a `20.x.x.x` public IP instead of `10.x.x.x`, and calls fail `403`. What is misconfigured?

1. CoreDNS is deleted
2. The `privatelink.vaultcore.azure.net` Private DNS Zone is missing or unlinked from the AKS/Hub VNet
3. TLS 1.3 is disabled
4. Key Vault ran out of disk

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** The `privatelink.vaultcore.azure.net` Private DNS Zone is missing or unlinked from the AKS/Hub VNet

**Explanation:** Private Endpoints require a linked Private DNS Zone (or DNS forwarder) so VNet workloads resolve the private IP instead of the blocked public endpoint.

**Linked Lesson ID:** `02-networking__README`

</details>

---

## q-l3-azure-rbac-kv — L3 · Scenario · Azure RBAC

**Question:** A Managed Identity has `Contributor` on a Resource Group yet receives `ForbiddenByRbac` reading a Key Vault secret. Why?

1. Key Vault requires Owner
2. `Contributor` grants control-plane management only — secret reads need the data-plane role `Key Vault Secrets User`
3. Managed Identities cannot access Key Vault
4. Key Vault blocks HTTPS

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** `Contributor` grants control-plane management only — secret reads need the data-plane role `Key Vault Secrets User`

**Explanation:** In Azure RBAC mode, control-plane (`Contributor`) and data-plane (`Key Vault Secrets User`) permissions are strictly separate.

**Linked Lesson ID:** `03-azure-cloud__README`

</details>

---

## q-l4-defender-contain — L4 · Scenario · Defender for Containers

**Question:** Defender alerts on a suspicious binary drop (`curl | sh`) inside a live prod AKS pod. What should you do FIRST?

1. Delete the pod immediately
2. Isolate/quarantine the pod network traffic while preserving logs, digest, and audit evidence
3. Disable Defender alerts
4. Restart the whole AKS cluster

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Isolate/quarantine the pod network traffic while preserving logs, digest, and audit evidence

**Explanation:** Deleting the pod destroys forensic memory/filesystem evidence. Quarantine traffic first (deny-all NetworkPolicy / remove Service selector), preserve evidence, rotate secrets, then redeploy patched.

**Linked Lesson ID:** `08-devsecops-and-security__defender-for-containers-and-runtime`

</details>

---

## q-l5-hipaa-abuse — L5 · Scenario · HIPAA AI Compliance

**Question:** Beyond signing a Microsoft BAA, what default Azure OpenAI setting should regulated healthcare teams review before sending raw PHI prompts?

1. Font size of completions
2. Modified/disabled Abuse Monitoring opt-out status (default may allow human review of flagged prompts)
3. Disabling Private Endpoints
4. Enabling public access

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Modified/disabled Abuse Monitoring opt-out status (default may allow human review of flagged prompts)

**Explanation:** Confirm every service is HIPAA-eligible AND review Abuse Monitoring exemption plus zero-PHI logging/semantic caching controls.

**Linked Lesson ID:** `15-system-design-and-architecture__hipaa-ai-platform-azure`

</details>

---

## q-l4-gateway-api-ref — L4 · Find the Error · Kubernetes Gateway API

**Question:** An `HTTPRoute` in namespace `team-a` routes to a `Service` in `shared-auth`, but status reports `RefNotPermitted`. Which resource fixes this safely?

1. ClusterRoleBinding
2. ReferenceGrant in `shared-auth`
3. DaemonSet
4. LimitRange

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** ReferenceGrant in `shared-auth`

**Explanation:** Gateway API blocks cross-namespace backend references by default. Add a scoped `ReferenceGrant` inside the target namespace (`shared-auth`).

**Linked Lesson ID:** `04-kubernetes-and-containers__gateway-api-and-cilium-ebpf`

</details>

---

## q-l4-cilium-hubble — L4 · Command · Cilium & eBPF

**Question:** Which Hubble command quickly filters live network-policy dropped packets inside namespace `prod-claims`?

1. hubble observe --namespace prod-claims --verdict DROPPED
2. iptables -L -n
3. kubectl logs kube-proxy
4. docker network inspect

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** hubble observe --namespace prod-claims --verdict DROPPED

**Explanation:** `hubble observe --verdict DROPPED` surfaces exact source/destination pods, ports, and drop reasons from Cilium eBPF telemetry.

**Linked Lesson ID:** `04-kubernetes-and-containers__gateway-api-and-cilium-ebpf`

</details>

---

## q-l4-keda-dual-hpa — L4 · Find the Error · KEDA Autoscaling

**Question:** What happens when a team keeps a manual CPU-based `HorizontalPodAutoscaler` AND attaches a KEDA `ScaledObject` to the same Deployment?

1. They cooperate smoothly by averaging replicas
2. They fight each other continuously because KEDA creates and owns its own HPA
3. Kubernetes scales to zero forever
4. Kafka deletes the topic

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** They fight each other continuously because KEDA creates and owns its own HPA

**Explanation:** Combine CPU and external queue triggers inside one `ScaledObject` — never manage two separate HPAs on the same Deployment.

**Linked Lesson ID:** `04-kubernetes-and-containers__keda-event-driven-autoscaling`

</details>

---

## q-l6-vllm-vram — L6 · Architecture · vLLM GPU Sizing

**Question:** Roughly how much GPU VRAM do model weights ALONE occupy for a 13B parameter model in FP16 / BF16 (before KV cache)?

1. ~6 GB
2. ~13 GB
3. ~26 GB
4. ~90 GB

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** ~26 GB

**Explanation:** FP16/BF16 stores 2 bytes per parameter (~2 GB per billion params), so 13B ≈ 26 GB just for weights — leaving zero room on a 24 GB GPU without quantization!

**Linked Lesson ID:** `13-ai-platform-genai-mlops__vllm-mcp-security-and-llmops-evals`

</details>

---

## q-l6-mcp-deputy — L6 · Scenario · MCP & Agent Security

**Question:** An MCP tool server connects to a document store using a single global admin service account regardless of who called the agent. Which vulnerability class is this?

1. Buffer overflow
2. Confused Deputy / Broken Access Control
3. ARP spoofing
4. DNS amplification

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Confused Deputy / Broken Access Control

**Explanation:** Always pass caller identity On-Behalf-Of and enforce document-level ACLs so agents cannot retrieve data the calling user cannot view.

**Linked Lesson ID:** `13-ai-platform-genai-mlops__vllm-mcp-security-and-llmops-evals`

</details>

---

## q-l6-crossplane-tf — L6 · Architecture · Crossplane vs Terraform

**Question:** What happens if Terraform AND Crossplane both manage the exact same Azure PostgreSQL resource?

1. High availability improves automatically
2. Both continuously overwrite each other in an endless drift loop
3. Costs drop by 50%
4. Argo CD disables RBAC

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Both continuously overwrite each other in an endless drift loop

**Explanation:** Enforce strict single ownership: Terraform for core foundational cloud layers, Crossplane (if adopted) only for separate app-scoped Compositions.

**Linked Lesson ID:** `21-career-growth-and-future-tech__platform-engineering-crossplane-backstage-finops`

</details>

---

## q-l5-eks-prefix — L5 · Scenario · AWS EKS Networking

**Question:** Which AWS VPC CNI setting resolves rapid pod IP exhaustion on EKS worker nodes by allocating `/28` (16-IP) blocks instead of individual secondary IPs?

1. ENABLE_PREFIX_DELEGATION=true
2. HOST_NETWORK=true
3. DISABLE_COREDNS=true
4. MAX_PODS=10

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** ENABLE_PREFIX_DELEGATION=true

**Explanation:** Prefix Delegation assigns `/28` IPv4 prefixes per ENI slot, multiplying max pod density per EC2 instance dramatically.

**Linked Lesson ID:** `14-aws-and-gcp-platforms__eks-and-gke-deep-dive`

</details>

---

## q-l5-gke-autopilot — L5 · Architecture · GKE Autopilot FinOps

**Question:** Why does leaving oversized `requests.memory: 8Gi` on a 400Mi API hurt cloud bills immediately on GKE Autopilot?

1. GKE disables autoscaling
2. Autopilot bills directly on **requested** pod vCPU/memory/ephemeral storage
3. Autopilot doubles TLS fees
4. Google blocks Spot VMs

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Autopilot bills directly on **requested** pod vCPU/memory/ephemeral storage

**Explanation:** Right-size requests using real Prometheus history before moving workloads to GKE Autopilot so you pay for actual capacity needs.

**Linked Lesson ID:** `14-aws-and-gcp-platforms__eks-and-gke-deep-dive`

</details>

---

## q-l5-tf-state-drift — L5 · Scenario · Terraform State Safety

**Question:** After someone manually edited a database tag in the Azure portal, `terraform plan` proposes `-/+` destroy and replace on a production DB. What is your first move?

1. Run `terraform apply -auto-approve` immediately
2. STOP, inspect the full plan diff, verify whether the change was intentional, and reconcile safely via HCL/import/ignore_changes before any apply
3. Delete `terraform.tfstate`
4. Disable state locking

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** STOP, inspect the full plan diff, verify whether the change was intentional, and reconcile safely via HCL/import/ignore_changes before any apply

**Explanation:** Never apply a destructive replacement (`-/+`) plan blindly in production. Inspect the exact triggering attribute first and preserve data safety.

**Linked Lesson ID:** `05-infrastructure-as-code__README`

</details>

---

## q-l5-finops-requests — L5 · Scenario · Kubernetes FinOps

**Question:** Cluster compute spend rises 40% while actual CPU utilization stays around 20%. Which root cause is MOST common on AKS/EKS?

1. Too many ConfigMaps
2. Developers over-requesting `requests.cpu`, causing Cluster Autoscaler to add nodes for unused reservations
3. TLS 1.3 overhead
4. Running alpine images

<details><summary>Reveal Answer &amp; Explanation</summary>

**Correct Answer:** Developers over-requesting `requests.cpu`, causing Cluster Autoscaler to add nodes for unused reservations

**Explanation:** The scheduler and Cluster Autoscaler size nodes from **requests**, not live CPU graphs. Right-size requests using p95/p99 Prometheus usage + OpenCost showback.

**Linked Lesson ID:** `21-career-growth-and-future-tech__platform-engineering-crossplane-backstage-finops`

</details>

---
