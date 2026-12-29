# Knowledge-Check Quizzes & Answer Keys (L0–L6)

> Auto-generated from `src/data/universityCatalog.ts` (**22 questions** covering Levels L0 through L6). Attempt each question before reading the answer key.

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
