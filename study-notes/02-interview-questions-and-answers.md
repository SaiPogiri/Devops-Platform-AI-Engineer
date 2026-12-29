# Interview Questions & Structured Answers

> Auto-generated from `src/data/interviewQuestions.ts` (**32 scenarios** spanning: 4–5 yrs, Senior, Lead, Architect, Beginner (L0–L2)).

---

## AKS-01 — AKS & Kubernetes (4–5 yrs · Difficulty 3/6)

**Question:** A production microservice pod in AKS keeps entering CrashLoopBackOff with exit code 137. Walk through your exact investigation and fix.

**Short Answer (15–30s):** Exit code 137 usually means SIGKILL—most commonly cgroup OOMKilled when the container crosses its memory limit. I inspect pod events, previous container logs, and resource metrics before adjusting limits, JVM heap sizing, or probing for a memory leak.

**Detailed Answer:** First verify blast radius (one replica vs whole deployment) and recent rollouts. Run `kubectl describe pod` to confirm `Reason: OOMKilled` and `Exit Code: 137`. Check `kubectl logs --previous` and historical memory curves in Prometheus/Azure Monitor. For Java workloads, confirm `-XX:MaxRAMPercentage` leaves headroom for metaspace and native memory below `limits.memory`. If it is a leak, capture diagnostics before bumping limits blindly. Also check whether an aggressive `livenessProbe` caused a kill loop during slow startup.

**Project Connection:** At Wipro, I troubleshoot pod memory, disk, and networking bottlenecks across 100+ microservices on AKS, including Java web apps modernized from Java 8 to Java 21 / Tomcat 10.

**Commands / Config:**
```bash
kubectl describe pod <pod> -n <ns>
kubectl logs <pod> -n <ns> --previous --tail=200
kubectl top pod <pod> -n <ns> --containers
```

**Follow-up Questions:**
- What is the difference between exit code 137 and exit code 143?
- Why might you set CPU requests without a CPU limit in latency-sensitive services?

**Common Mistakes:**
- Blindly doubling memory limits without checking if there is a memory leak.
- Checking current logs instead of `--previous` after a container restart.
- Putting downstream DB checks inside `livenessProbe`.

**What the Interviewer Tests:** Whether you diagnose Linux cgroup OOM mechanics methodically rather than guessing and restarting pods.

---

## AKS-02 — AKS & Kubernetes (Senior · Difficulty 4/6)

**Question:** Compare Azure CNI, Azure CNI Overlay, and legacy Kubenet for an AKS cluster running 100+ microservices. Why does that decision matter long-term?

**Short Answer (15–30s):** Flat Azure CNI assigns every pod a VNet IP, which simplifies direct pod routing but risks subnet IP exhaustion at scale. Azure CNI Overlay (or Powered by Cilium) decouples pod CIDRs from VNet IPs, avoiding exhaustion and scaling far more cleanly. Kubenet is legacy/deprecated for new clusters.

**Detailed Answer:** In flat Azure CNI, you have to pre-calculate `maxPods × nodes + surge nodes` inside your VNet subnet, which hurts when running dense microservice clusters or blue/green upgrades in enterprise hub-and-spoke networks with tight IP space. Overlay uses private cluster pod CIDRs routed inside the node network while keeping Azure infrastructure integration. Cilium adds eBPF dataplane performance and richer observability/NetworkPolicy enforcement. Also confirm which plugin runs in your Wipro clusters before referencing it (`[VERIFY WITH USER]`).

**Project Connection:** Relevant directly to scaling multi-environment AKS clusters for 100+ microservices and resolving pod networking bottlenecks at Wipro.

**Follow-up Questions:**
- How do you size subnets when planning node pool upgrades (maxSurge)?
- What breaks if CoreDNS pods share a user node pool with bursty Java services?

**Common Mistakes:**
- Forgetting surge nodes during AKS upgrades double subnet IP consumption temporarily.
- Recommending Kubenet for greenfield enterprise clusters.

**What the Interviewer Tests:** Capacity planning, VNet IP math, and awareness of current vs deprecated AKS networking options.

---

## AKS-03 — DevSecOps & IAM (Senior · Difficulty 4/6)

**Question:** Explain how Azure Workload Identity and the Secrets Store CSI Driver eliminate plaintext Kubernetes secrets. What fails when pods cannot mount secrets?

**Short Answer (15–30s):** Workload Identity federates a Kubernetes ServiceAccount OIDC token with a Microsoft Entra Managed Identity so pods obtain short-lived Azure tokens with zero stored client secrets. The CSI driver mounts Key Vault secrets directly into the pod filesystem. Common failures stem from mismatched federated subjects, missing `use: "true"` labels, RBAC gaps, or Private Endpoint DNS issues.

**Detailed Answer:** When the pod starts, the mutating webhook injects the federated token path and Entra env vars if the pod carries `azure.workload.identity/use: "true"`. The CSI driver uses that identity to fetch secrets from Key Vault. Eliminating static Service Principal secrets reduces blast radius and strengthens HIPAA audit posture. On failure, inspect `SecretProviderClass`, pod events, CSI driver/provider logs, federated credential `issuer`/`subject` (`system:serviceaccount:<ns>:<sa>`), and Key Vault RBAC (`Key Vault Secrets User`).

**Project Connection:** Directly mirrors Wipro experience centralizing Kubernetes secrets in Azure Key Vault using the Secrets Store CSI Driver and passwordless Workload Identity.

**Commands / Config:**
```bash
kubectl describe secretproviderclass <spc> -n <ns>
kubectl logs -n kube-system -l app=secrets-store-provider-azure --tail=100
```

**Follow-up Questions:**
- What happens to already-running pods if Key Vault has a brief outage?
- How do you rotate a secret and make the application pick it up without manual restarts?

**Common Mistakes:**
- Confusing retired `aad-pod-identity` with modern OIDC Workload Identity.
- Syncing secrets back into plain Kubernetes `Secret` objects unnecessarily when file mounts suffice.

**What the Interviewer Tests:** End-to-end understanding of OIDC federation, secret lifecycle, and HIPAA-aligned least privilege.

---

## GITOPS-01 — CI/CD & GitOps (Senior · Difficulty 4/6)

**Question:** Why choose pull-based Argo CD GitOps over running `kubectl apply` directly from Jenkins? And with auto-sync enabled, what stops a bad change from breaking Production?

**Short Answer (15–30s):** Argo CD removes cluster-admin credentials from CI, continuously detects drift, makes Git the single audit trail, and simplifies rollback via `git revert`. Auto-sync is made safe through branch protection, PR approvals, CI security gates, staged env promotion (Dev→QA→UAT→Pre-Prod→Prod), sync windows, health checks, and manual sync gates for prod if policy requires.

**Detailed Answer:** With push-based Jenkins deploys, CI needs network line-of-sight and write credentials to production clusters, and nothing warns you if someone runs `kubectl edit` out-of-band. Argo CD pulls desired state from Git, runs inside the cluster, reconciles drift automatically (with optional `selfHeal`), and surfaces exact resource diffs. Production guardrails include immutable image tags, GitHub branch protection, SonarQube/Fortify/Black Duck gates in CI, health-gated progressive rollouts, and optional manual prod promotion PRs.

**Project Connection:** At Wipro, moving to Argo CD GitOps with auto-sync, rollback, and drift detection sustained 99.9% weekly production release reliability.

**Follow-up Questions:**
- When would you intentionally disable `selfHeal` or `prune` in production?
- How do you handle fields mutated dynamically by HPA so Argo CD does not flap `OutOfSync`?

**Common Mistakes:**
- Treating auto-sync as "push straight to prod with zero review".
- Using `:latest` image tags in GitOps manifests.

**What the Interviewer Tests:** Security boundary awareness, drift management, and real release governance.

---

## TF-01 — Terraform & IaC (Senior · Difficulty 4/6)

**Question:** With 100+ microservices across 5 environments, how do you design Terraform state and module structure so one bad `apply` cannot break all environments?

**Short Answer (15–30s):** Split state by environment and blast radius (networking/foundation vs AKS platform vs shared data vs apps), store remote state in versioned Azure Blob Storage with locking, pin provider/module versions, enforce CI-only plan/apply with PR approvals, and use `prevent_destroy` on stateful resources.

**Detailed Answer:** A single monolithic state file creates slow plans, high locking contention, and catastrophic blast radius. Layering state (e.g., `core-network`, `shared-security`, `aks-platform`) lets teams iterate safely. Remote state in Azure Storage with soft delete + blob versioning recovers from corruption. Prefer `for_each` over `count` for keyed resources so deleting one item does not force recreation of subsequent indexed items. Run `terraform plan -refresh-only` periodically for drift visibility.

**Project Connection:** At Wipro, I architected and scaled multi-environment AKS clusters with Terraform across Dev, QA, UAT, Pre-Prod, and Prod (`[VERIFY WITH USER]` exact repo/state layout).

**Follow-up Questions:**
- When do you use `moved {}` blocks vs `terraform state mv`?
- How would you explain Terraform vs Azure Bicep to a VP choosing an Azure standard?

**Common Mistakes:**
- Putting all 5 environments into a single Terraform state file.
- Running `terraform apply` from developer laptops with stale state.
- Using `terraform force-unlock` without confirming no CI run is active.

**What the Interviewer Tests:** Production IaC maturity, blast-radius isolation, and safe state recovery discipline.

---

## MIG-01 — Migrations & Messaging (Lead · Difficulty 5/6)

**Question:** How do you approach a zero-downtime migration like Keycloak v14 to RHBK 26 or Kafka ZooKeeper to KRaft? What is your safety checklist before cutover?

**Short Answer (15–30s):** I treat stateful/identity migrations as staged, reversible changes: read official upgrade guides for breaking changes (WildFly→Quarkus for RHBK, quorum bridge for KRaft), rehearse on a prod-like clone, preserve issuer/token or partition compatibility, define objective rollback triggers, validate under real traffic, and keep the old path ready until soak completes.

**Detailed Answer:** Keycloak v14 (WildFly) → RHBK 26 (Quarkus) changes configuration flags, container runtime, themes/SPIs, and DB schemas — test every realm, client, OIDC claim, and JWKS signature path in UAT first. For Kafka ZooKeeper → KRaft, verify metadata migration compatibility, monitor controller quorum health, under-replicated partitions, and consumer lag throughout cutover. Never tie two irreversible migrations into the same release window.

**Project Connection:** Directly grounded in Wipro zero-downtime migrations: Keycloak v14 → RHBK 26, Kafka ZooKeeper → KRaft, and on-prem Redis → Azure Cache for Redis (`[VERIFY WITH USER]` exact cutover details).

**Follow-up Questions:**
- What happens to existing user JWTs if the signing key or `iss` URL changes during cutover?
- In Kafka, why does increasing consumers beyond the partition count not reduce lag?

**Common Mistakes:**
- Skipping a dry-run migration against sanitized production-shaped data.
- Defining no rollback boundary ("point of no return").

**What the Interviewer Tests:** Risk engineering, rollback thinking, and deep familiarity with stateful upgrades.

---

## SRE-01 — SRE & Observability (Senior · Difficulty 4/6)

**Question:** How do you design SLI/SLO alerting to reduce alert fatigue and lower MTTR without missing real user-facing outages?

**Short Answer (15–30s):** Alert on user-visible symptoms (error rate, latency, saturation via error-budget burn rates) rather than noisy static CPU thresholds. Route fast-burn alerts to paging and slow-burn alerts to tickets, pair every alert with a runbook link, and correlate metrics, logs, and traces via structured context.

**Detailed Answer:** Define SLIs from the user boundary (e.g., % of APIM/Ingress requests returning non-5xx within latency budget). A single 99.9% SLO gives a ~43.8-minute monthly error budget. Multi-window burn-rate alerts detect real incidents rapidly while ignoring brief blips. Review noisy alerts in blameless postmortems and delete or retune any alert that triggers without human action.

**Project Connection:** At Wipro, I built observability dashboards and SLI/SLO alerts across Prometheus, Grafana, Azure Monitor, Application Insights, Log Analytics, and New Relic, and led incident response + structured RCA.

**Follow-up Questions:**
- How would adding OpenTelemetry improve cross-service root cause analysis?
- How do you separate an SLA from an SLO when talking to stakeholders?

**Common Mistakes:**
- Paging engineers whenever CPU hits 80% for 2 minutes even when users see zero errors.
- Confusing internal SLO targets with external contractual SLAs.

**What the Interviewer Tests:** Practical SRE maturity—reliability economics over dashboard hoarding.

---

## AI-01 — AI Platform & APIM (Architect · Difficulty 5/6)

**Question:** How do you securely expose Azure AI Foundry and FastAPI agentic workloads to enterprise users while controlling latency, cost, and abuse?

**Short Answer (15–30s):** Place Azure APIM in front of FastAPI/AI Foundry to enforce JWT validation, claims verification, tenant-aware rate/token quotas, and audit logging. Isolate GPU-enabled AKS node pools with taints/tolerations and autoscale rules, manage secrets via Key Vault + Workload Identity, and add fallback/timeout guardrails for upstream LLM hiccups.

**Detailed Answer:** Never let browsers or untrusted callers hit model endpoints directly. Enforce identity through Keycloak/RHBK or Entra ID, verify claims at APIM, strip sensitive data/PHI before prompts leave HIPAA boundaries, and track token/latency telemetry per consumer. Use dedicated tainted GPU pools with scale-to-zero or schedule rules when idle so test GPUs do not silently burn budget 24/7. Add timeouts, bounded retries, caching, and deterministic fallbacks.

**Project Connection:** Combines Wipro (Azure AI Foundry + FastAPI behind APIM + Keycloak on GPU AKS) and personal prototype Vochr (multi-provider fallback Groq → Workers AI → OpenRouter → offline with 5s timeout, 20 req/min limit, and 3-min cache).

**Follow-up Questions:**
- How do you mitigate prompt injection when an agent calls internal tools or APIs?
- Compare Azure AI Foundry, AWS Bedrock, and Google Vertex AI from a platform engineer perspective.

**Common Mistakes:**
- Leaving GPU node pools running 24/7 for testing workloads.
- Using unbounded retries on LLM APIs, multiplying token cost during outages.

**What the Interviewer Tests:** Whether you treat AI workloads with the same security, cost, and reliability rigor as core production systems.

---

## DR-01 — Azure & DR (Architect · Difficulty 5/6)

**Question:** Walk through designing multi-region failover and disaster recovery on Azure for a HIPAA-regulated platform. How do RTO and RPO drive your architecture?

**Short Answer (15–30s):** RTO (acceptable downtime) and RPO (acceptable data loss) dictate whether you use Backup & Restore, Pilot Light, Warm Standby, or Active-Active. Azure Traffic Manager (or Front Door) handles DNS/global failover, while data replication, ACR geo-replication, Key Vault recovery, and regular game-day failover tests make DR real rather than theoretical.

**Detailed Answer:** Stateless AKS workloads are easy to redeploy via Terraform + Argo CD; stateful data (databases, Redis, Kafka messages, Key Vault secrets) and external egress/whitelisting are where DR actually fails. Pair Azure Traffic Manager priority routing with health probes, keep regional Terraform configs symmetric, configure Azure Backup with immutability/geo-redundancy where HIPAA requires, and validate failover runbooks quarterly so DNS TTLs, Private DNS links, and cert bindings work under pressure.

**Project Connection:** At Wipro, I engineered multi-region failover and disaster recovery using Azure Traffic Manager and Azure Backup alongside Azure Cost Management.

**Follow-up Questions:**
- When would you pick Azure Front Door instead of Azure Traffic Manager?
- What hidden DNS TTL or connection-caching issues slow real Traffic Manager failovers?

**Common Mistakes:**
- Designing multi-region AKS without checking how stateful databases and identity fail over.
- Never running an actual failover drill to measure real RTO.

**What the Interviewer Tests:** Systems-level realism about stateful DR, cost trade-offs, and compliance evidence.

---

## LEAD-01 — Wipro & Leadership (Lead · Difficulty 4/6)

**Question:** You lead 4 engineers on a regulated platform. Tell me about a time you balanced release speed, security compliance, and team sustainability.

**Short Answer (15–30s):** Lead with context (HIPAA Medicare Advantage platform, 100+ microservices), explain the competing pressure (release urgency vs security gate or reliability risk), describe the collaborative trade-off you drove across your 4 engineers and stakeholders, and share the concrete outcome without exaggerating.

**Detailed Answer:** Use STAR strictly backed by a real memory from your Wipro tenure (`[VERIFY WITH USER]`: pick one exact sprint/release example!). Highlight how you avoid being a "Department of No": automate checks early in CI (SonarQube/Fortify/Black Duck), document exceptions with expiration and risk acceptance rather than silent bypasses, split ownership clearly across the 4 engineers, and run blameless retros so the team gets faster over time.

**Project Connection:** Directly grounded in Wipro Senior DevOps Engineer role leading 4 engineers across sprint planning, design reviews, vendor/client coordination, and production releases.

**Follow-up Questions:**
- How do you mentor junior DevOps engineers who are new to Kubernetes debugging?
- How do you handle a vendor or stakeholder pushing to skip a security gate before a deadline?

**Common Mistakes:**
- Saying "I did everything myself" instead of showing delegation and team growth.
- Giving a vague hypothetical instead of a grounded real example.

**What the Interviewer Tests:** Senior/Lead judgment, calm stakeholder negotiation, and people leadership.

---

## SIDE-01 — Side Projects (4–5 yrs · Difficulty 3/6)

**Question:** Your resume notes Spotin, Vochr, and AquaV are AI-coded. What did you personally engineer and what DevOps lessons carried over?

**Short Answer (15–30s):** I am transparent that AI tools generated the application code. My engineering ownership was product definition, system boundaries, free-tier hosting architecture, GitHub Actions CI/CD pipelines, security/privacy basics (CSP, RLS, secret separation, Keystore encryption), and testing on physical Android devices.

**Detailed Answer:** Concrete examples interviewers love: in **Spotin**, 7 pinned GitHub Actions workflows, unified Cloudflare Worker (`static + /api/*`), smoke tests, R8 APK releases, strict CSP, and public-only client keys. In **Vochr**, Postgres RLS + isolated coupon table, DPDP Act 2023 alignment, multi-provider AI fallback chain (5s timeout, rate limit, cache), daily keepalive cron, and 49/49 Vitest tests. In **AquaV**, offline parity between Web IndexedDB and Android Room SQLite via shared JSON seeds, plus excluding `.apk` from the Workbox SPA fallback so downloads actually work.

**Project Connection:** Cleanly separates commercial Wipro experience from independent AI-assisted prototyping while showcasing real DevOps judgment.

**Follow-up Questions:**
- What breaks first if Vochr or Spotin suddenly received 10,000 concurrent users?
- Why pin GitHub Actions by SHA/version instead of floating `@main` tags?

**Common Mistakes:**
- Trying to hide AI assistance or pretending you hand-wrote every line of Kotlin/React.
- Pitching personal prototypes as enterprise production systems.

**What the Interviewer Tests:** Integrity, AI-era engineering judgment, and end-to-end delivery instinct.

---

## BEG-01 — Fundamentals & Linux (Beginner (L0–L2) · Difficulty 1/6)

**Question:** A user says "the website is down!" Explain in plain English how you check whether the problem is DNS, network connectivity, the server process, or application code.

**Short Answer (15–30s):** Work step by step from the user toward the app: check DNS resolution (`nslookup`/`dig`), network reachability and TLS/HTTP status (`curl -v`), whether the server process/service is listening (`systemctl status` and `ss -tulnp`), and finally the application logs.

**Detailed Answer:** Start by checking if everyone sees the error or just one user. Test DNS to confirm the domain resolves to the right IP. Run `curl -i https://site` to inspect the HTTP code: timeout points to firewall/network, `502`/`503` means reverse proxy cannot reach the app, `500` points to an app bug or failed DB call, and SSL errors point to an expired certificate. On the server, inspect service status, disk (`df -h`), RAM (`free -h`), and recent logs (`journalctl -u app -n 50`).

**Project Connection:** Foundation for every real production triage runbook before jumping into Kubernetes or cloud tools.

**Commands / Config:**
```bash
dig example.com
curl -iv https://example.com
systemctl status nginx
journalctl -u nginx -n 50
```

**Follow-up Questions:**
- What is the difference between HTTP 401 and HTTP 403?
- What happens if a server disk hits 100% full?

**Common Mistakes:**
- Immediately restarting the server before reading logs (losing useful clues).
- Confusing DNS failure with an application crash.

**What the Interviewer Tests:** Structured bottom-up troubleshooting habits and clear communication.

---

## BEG-02 — Fundamentals & Linux (Beginner (L0–L2) · Difficulty 2/6)

**Question:** Explain Docker images vs. containers to a non-technical teammate, and describe what you check first when a container exits immediately after `docker run`.

**Short Answer (15–30s):** An image is a read-only recipe/blueprint (app code + runtime + libraries). A container is a live running copy created from that image. If a container exits right away, check `docker ps -a` for the exit code and `docker logs <container>` for the crash error.

**Detailed Answer:** One Docker image can launch dozens of identical containers. Containers stop immediately for two classic beginner reasons: either the startup command finished (no foreground process running, e.g., exit code `0`), or the app threw an error/missing environment variable (non-zero exit code like `1` or `127`). Use `docker ps -a`, `docker logs <id>`, and `docker inspect <id>` to inspect exact command, env vars, and exit code.

**Project Connection:** Core L2 skill leading into Kubernetes Pods, CrashLoopBackOff, and CI/CD container builds.

**Commands / Config:**
```bash
docker ps -a
docker logs <container-id>
docker inspect <container-id> --format='{{.State.ExitCode}} {{.State.Error}}'
```

**Follow-up Questions:**
- Why should you copy `requirements.txt` before `COPY . .` in a Dockerfile?
- Why avoid running containers as the `root` user?

**Common Mistakes:**
- Running `docker ps` without `-a` and thinking the container "disappeared".
- Treating a container like a permanent VM that stores important database files inside its writable layer.

**What the Interviewer Tests:** Mental model clarity around immutable packaging and basic container debugging.

---

## POL-01 — Policy & Governance (Senior · Difficulty 4/6)

**Question:** Compare preventive, detective, and corrective policies in Kubernetes and Azure. How do you roll out a strict new admission policy without causing a production outage?

**Short Answer (15–30s):** Preventive blocks bad requests before persistence (PSA `enforce`, Kyverno `Enforce`, Azure Policy `Deny`), detective alerts on existing/new violations (`Audit`, `PolicyReport`), and corrective auto-remediates (`mutate`, `DeployIfNotExists`). Always roll out safely: Unit test → CI dry-run → Cluster Audit (1–2 weeks) → Warn → Enforce progressively with tracked time-bound exemptions.

**Detailed Answer:** Never jump straight from authoring a Rego/Kyverno rule to cluster-wide `Enforce`. Run unit tests (`kyverno test` / `gator verify`), deploy in `Audit`/`dryrun` mode to build an inventory of legacy offenders, share violation dashboards with owning teams, switch to `warn` so CI/kubectl shows upcoming blocks, then promote `Sandbox → Dev → UAT → Prod` namespace by namespace. Always exclude `kube-system` and webhook namespaces so admission failures cannot deadlock the cluster.

**Project Connection:** Directly ties together Module 23 (Policy & Governance University) and Scenario 4 (security policy blocking prod deploy).

**Commands / Config:**
```bash
kubectl get policyreport -A
kubectl get constrainttemplates
kubectl patch clusterpolicy <name> --type=merge -p '{"spec":{"validationFailureAction":"Audit"}}'
```

**Follow-up Questions:**
- Why can mutating webhooks cause perpetual Argo CD OutOfSync drift?
- What must every approved policy exemption record include?

**Common Mistakes:**
- Forgetting to exclude `kube-system` / webhook namespaces with `failurePolicy: Fail`.
- Disabling the entire policy engine permanently during a P1 instead of issuing a narrow scoped exemption.

**What the Interviewer Tests:** Risk-managed DevSecOps governance that balances security enforcement with platform reliability.

---

## POL-02 — Policy & Governance (Lead · Difficulty 5/6)

**Question:** A `ValidatingWebhookConfiguration` or Kyverno policy is blocking an urgent P1 production hotfix. Walk through your exact technical and governance response.

**Short Answer (15–30s):** Do not turn off the entire policy engine cluster-wide. Confirm the exact rule and violation, apply the narrowest temporary unblock (a time-bound `PolicyException` scoped strictly to that Deployment/digest or revert just that single rule to `Audit`), obtain documented SecOps/Lead approval with an incident ticket, restore service, then fix the underlying pipeline/manifest issue and re-enable `Enforce`.

**Detailed Answer:** Speed matters during P1s, but silent governance bypasses create audit failures in HIPAA/PCI environments. First pull the exact denial message from ReplicaSet events or webhook logs. If the hotfix image simply missed signing due to a CI outage, issue a 24-hour `PolicyException` tied to that exact namespace, Deployment name, and image SHA — with an automatic expiry alert. If the policy itself had a bug affecting multiple namespaces, revert that single policy to `Audit` via GitOps PR and follow up with a regression unit test.

**Project Connection:** Essential Lead/Principal judgment in regulated healthcare/FinTech environments.

**Follow-up Questions:**
- How do native CEL `ValidatingAdmissionPolicy` rules reduce webhook deadlock risk?
- How do you audit break-glass usage after an incident closes?

**Common Mistakes:**
- Running `kubectl delete validatingwebhookconfiguration` blindly as the default response.
- Leaving emergency exemptions active forever with no expiration date.

**What the Interviewer Tests:** Calm crisis judgment, blast-radius minimization, and auditability under pressure.

---

## TRBL-01 — SRE & Observability (Senior · Difficulty 4/6)

**Question:** An external partner reports TLS certificate errors on your HTTPS API, yet all Kubernetes pods are `Running 1/1` with green internal health checks. Walk through triage and prevention.

**Short Answer (15–30s):** Internal HTTP probes bypass external TLS termination. Inspect the live external certificate via `openssl s_client`, identify the terminating layer (CDN/App Gateway/Ingress/cert-manager), check renewal logs (`cert-manager` challenges or Key Vault IAM), restore a valid cert immediately, and add external blackbox SSL-expiry alerting (`< 30d` warn, `< 7d` page).

**Detailed Answer:** Run `echo | openssl s_client -servername api.example.com -connect api.example.com:443 2>/dev/null | openssl x509 -noout -dates -issuer` to verify expiry and chain. Check whether DNS-01 credentials expired, HTTP-01 `/.well-known/acme-challenge/` was blocked by a new WAF or `NetworkPolicy`, or Ingress failed to hot-reload the renewed Secret. Never treat internal `/healthz` as proof that external customers can connect securely.

**Project Connection:** Directly grounded in Scenario 5 (expired TLS certificate outage) and SRE observability standards.

**Commands / Config:**
```bash
echo | openssl s_client -servername api.example.com -connect api.example.com:443 2>/dev/null | openssl x509 -noout -dates -issuer
kubectl get certificate,certificaterequest,order,challenge -A
```

**Follow-up Questions:**
- How do you safely handle intermediate CA chain issues vs expiry issues?
- Why alert at both 30 days and 7 days instead of only 24 hours before expiry?

**Common Mistakes:**
- Relying only on internal HTTP liveness probes to verify public HTTPS availability.
- Checking only Kubernetes Secrets when TLS actually terminates on Azure Application Gateway or CDN.

**What the Interviewer Tests:** End-to-end traffic path awareness and proactive blackbox monitoring discipline.

---

## MIG-02 — Migrations & Messaging (Senior · Difficulty 4/6)

**Question:** Walk through how you plan a zero-downtime migration from Keycloak v14 (WildFly) to Red Hat Build of Keycloak (RHBK 26, Quarkus) without kicking active users out or breaking downstream APIs.

**Short Answer (15–30s):** Stand up RHBK 26 in parallel against a cloned DB/rehearsed realm import, preserve the exact OIDC `issuer` (`iss`) URL and RSA signing keys (`JWKS`), audit custom WildFly SPIs/themes for Jakarta EE breaks, verify decoded JWT claims byte-for-byte in UAT, lower DNS/Ingress TTL ahead of cutover, and keep v14 warm for instant rollback.

**Detailed Answer:** The biggest traps jumping from WildFly Keycloak v14 to Quarkus-based RHBK 26 are schema leaps, hostname v2 proxy headers (`KC_PROXY_HEADERS=xforwarded`), custom Java authenticators breaking on `javax.*` to `jakarta.*`, and subtle changes in `iss` or claim structure that trigger `401 Unauthorized` spikes at APIM/microservices. Always rehearse the full migration in UAT with synthetic login/refresh/JWKS tests, import active signing keys (or use dual-issuer grace windows), monitor `401/5xx` during the bake window, and define explicit abort criteria before decommissioning v14.

**Project Connection:** Directly maps to your Wipro Keycloak v14 → RHBK 26 identity modernization — verify exact cutover method and dual-run duration from your project notes (`[VERIFY WITH USER]`).

**Commands / Config:**
```bash
curl -sf https://sso-next.example.com/realms/<REALM>/.well-known/openid-configuration | jq '{issuer, jwks_uri}'
curl -sf https://sso-next.example.com/realms/<REALM>/protocol/openid-connect/certs | jq '.keys[].kid'
```

**Follow-up Questions:**
- What breaks immediately if the public `iss` URL changes trailing slash or hostname?
- How do Quarkus startup optimizations (`kc.sh build`) differ from WildFly runtime configuration?

**Common Mistakes:**
- Cutting over directly in production without rehearsing schema/realm import in UAT.
- Forgetting to preserve RSA signing keys or plan session drain, causing mass token rejections.

**What the Interviewer Tests:** OIDC/JWT internals, stateful migration safety, and zero-downtime cutover discipline.

---

## MIG-03 — Migrations & Messaging (Senior · Difficulty 4/6)

**Question:** How do you migrate Apache Kafka from ZooKeeper to KRaft safely with zero message loss, and what single metric MUST stay at zero between broker restarts?

**Short Answer (15–30s):** Deploy an odd-sized dedicated KRaft controller quorum (3 or 5 nodes) in migration mode, replicate metadata from ZooKeeper, roll brokers one by one while waiting for `UnderReplicatedPartitions == 0` between every restart, verify leader election/consumer lag, and finalize KRaft mode before retiring ZooKeeper.

**Detailed Answer:** First upgrade brokers to a compatible release and lock `inter.broker.protocol.version`. Enable `zookeeper.metadata.migration.enable=true` on the dedicated controller quorum so metadata syncs cleanly into `__cluster_metadata`. Never rush rolling restarts: after each broker comes back, confirm `UnderReplicatedPartitions == 0` and zero offline partitions via `kafka-topics.sh` and `kafka-metadata-quorum.sh`. Keep an eye on consumer group lag and ensure odd controller counts for Raft quorum fault tolerance.

**Project Connection:** Directly reinforces your Wipro Kafka ZooKeeper → KRaft zero-downtime migration story.

**Commands / Config:**
```bash
kafka-topics.sh --bootstrap-server <BROKER>:9092 --describe --under-replicated-partitions
kafka-metadata-quorum.sh --bootstrap-server <BROKER>:9092 describe --status
```

**Follow-up Questions:**
- Why must a Raft/KRaft controller quorum use 3 or 5 nodes instead of 2 or 4?
- If consumer lag spikes on a 6-partition topic, why does scaling consumers to 12 not help?

**Common Mistakes:**
- Rolling the next broker while partitions remain under-replicated.
- Deleting ZooKeeper immediately after final restart without a bake window.

**What the Interviewer Tests:** Distributed consensus awareness, replication safety gates, and operational rigor.

---

## MIG-04 — Migrations & Messaging (4–5 yrs · Difficulty 3/6)

**Question:** What breaks most often when migrating Java 8 / Tomcat 9 apps to Java 21 / Tomcat 10 in AKS containers, and how do you size JVM heap inside Kubernetes?

**Short Answer (15–30s):** Tomcat 10 switched from `javax.*` to `jakarta.*` namespaces (causing `NoClassDefFoundError` on older JARs), Java 11+ removed JAXB/JAX-WS modules, and legacy VM `-Xmx` flags cause cgroup OOMKills. Upgrade dependencies cleanly and use `-XX:+UseContainerSupport -XX:MaxRAMPercentage=70.0` leaving ~30% headroom for metaspace and native memory.

**Detailed Answer:** Run `mvn dependency:tree` and upgrade Spring/Hibernate/Servlet libs coherently (or assist with OpenRewrite / Eclipse Transformer). Inside Docker/AKS, Java 21 respects cgroup limits automatically — never hardcode `-Xmx2g` inside a `2Gi` pod! Leaving 25–35% of container memory for Metaspace, thread stacks, DirectByteBuffers, and GC overhead prevents exit code `137` OOMKills under traffic spikes.

**Project Connection:** Directly supports your Wipro modernization of legacy Java 8 web apps to Java 21 / Tomcat 10 on AKS.

**Commands / Config:**
```bash
JAVA_TOOL_OPTIONS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=70.0 -XX:+ExitOnOutOfMemoryError"
```

**Follow-up Questions:**
- Where does non-heap memory go in a JVM running inside a container?
- Why might you combine `ExitOnOutOfMemoryError` with Kubernetes restart rather than letting a half-dead JVM linger?

**Common Mistakes:**
- Mixing `javax.servlet` transitive JARs inside Tomcat 10.
- Setting `-Xmx` equal to Kubernetes `limits.memory`.

**What the Interviewer Tests:** Practical application modernization and container-aware JVM memory tuning.

---

## MIG-05 — Migrations & Messaging (Senior · Difficulty 4/6)

**Question:** How do you migrate on-prem Redis to Azure Cache for Redis with minimal risk and zero plaintext public exposure?

**Short Answer (15–30s):** Provision Azure Cache for Redis behind a Private Endpoint with TLS 1.2+ (`6380`) and matching eviction policy, decide whether state is ephemeral cache vs persistent sessions, run dual-write/RDB sync if stateful, shift microservice reads progressively via ConfigMap/feature flags while tracking hit ratio and latency, and keep instant fallback ready.

**Detailed Answer:** Verify restricted admin commands (`CONFIG`, `FLUSHALL`) and test Private DNS resolution (`privatelink.redis.cache.windows.net`) from inside AKS pods before cutover. Watch `evicted_keys`, `keyspace_hits`/`misses`, connection pool saturation, and DB CPU during progressive rollout in case cold cache triggers a thundering herd against backend databases. Prefer Entra ID authentication over long-lived access keys wherever the client SDK supports it.

**Project Connection:** Directly reflects your Wipro migration from on-prem Redis to Azure Cache for Redis.

**Commands / Config:**
```bash
redis-cli -h <CACHE>.redis.cache.windows.net -p 6380 --tls --latency-history -i 5
redis-cli -h <CACHE>.redis.cache.windows.net -p 6380 --tls INFO stats | grep -E 'hits|misses|evicted'
```

**Follow-up Questions:**
- What happens to backend SQL/API databases if you cut over to a completely empty cold cache during peak load?
- When is `allkeys-lru` dangerous compared to `volatile-lru` or `noeviction`?

**Common Mistakes:**
- Leaving port `6379` plaintext configuration when Azure enforces TLS on `6380`.
- Enabling cross-user semantic caching on HIPAA ePHI responses.

**What the Interviewer Tests:** Stateful cloud migration judgment, networking/TLS readiness, and cache failure modes.

---

## CICD-02 — CI/CD & GitOps (Senior · Difficulty 4/6)

**Question:** You manage Jenkins pipelines across 100+ Maven, npm, MSBuild, and Python microservices. How do you eliminate Jenkinsfile duplication and enforce SonarQube, Fortify, and Black Duck without stalling weekly releases?

**Short Answer (15–30s):** Centralize pipeline logic in a pinned, versioned Jenkins Shared Library (`@Library("platform-ci@v2.x") _`), run SAST/SCA gates in parallel, apply SonarQube "Clean as You Code" on new code, fail Black Duck/Fortify on CRITICAL exploitable issues with fixes available, and govern false positives via time-boxed AppSec waivers — never silent bypasses.

**Detailed Answer:** Each microservice keeps only a concise declarative `Jenkinsfile` specifying `stack`, image name, and scan project keys. Pin library tags so a single broken commit cannot break 100 repos at once. Use `waitForQualityGate` with explicit timeouts and webhook checks. When planning a future move to GitHub Actions or Azure DevOps, extract shell build/scan commands out of Groovy into portable scripts/containers first so migrations happen pilot-by-pilot with shadow builds.

**Project Connection:** Directly showcases your Wipro CI/CD leadership automating Maven, npm, MSBuild, and Python pipelines with SonarQube, Fortify, and Black Duck.

**Follow-up Questions:**
- How do you debug `waitForQualityGate` hanging until timeout when SonarQube UI already shows "Passed"?
- How do you prevent build caches from slowing down ephemeral AKS Jenkins agents?

**Common Mistakes:**
- Referencing `@main` on a Shared Library used by 100+ production services.
- Blocking Friday releases on 5-year-old legacy code-smell debt instead of new code.

**What the Interviewer Tests:** Platform scalability, developer velocity vs security balance, and Jenkins internals.

---

## CICD-03 — CI/CD & GitOps (4–5 yrs · Difficulty 3/6)

**Question:** Why does running `argocd app rollback` with auto-sync and self-heal enabled suddenly revert back to the broken release? What is the right production rollback workflow?

**Short Answer (15–30s):** Because Git remains the single source of truth — Argo CD `selfHeal: true` immediately detects drift between the rolled-back live state and `HEAD` in Git, then re-syncs the broken commit! The right permanent rollback is `git revert <bad-commit>` in the GitOps config repo (or temporarily pausing auto-sync only during an active P1, followed by Git revert).

**Detailed Answer:** In pull-based GitOps, rollbacks must be auditable commits so the cluster, PR history, and compliance trail always agree. Also watch out for HPA-managed `spec.replicas` and mutating webhooks (e.g., Kyverno `mutate`) creating perpetual `OutOfSync` loops unless handled cleanly via omitted replicas or targeted `ignoreDifferences`.

**Project Connection:** Directly reinforces your Wipro Argo CD GitOps ownership supporting weekly releases across 100+ microservices.

**Commands / Config:**
```bash
git revert --no-edit <BAD_COMMIT_SHA>
git push origin main
argocd app wait <APP_NAME> --health --sync --timeout 180
```

**Follow-up Questions:**
- How do `AppProject` RBAC restrictions limit blast radius in a multi-team Argo CD cluster?
- What is the difference between `prune: true` and `selfHeal: true`?

**Common Mistakes:**
- Turning off auto-sync permanently after an emergency hotfix and leaving Git stale for weeks.
- Keeping plaintext Kubernetes secrets inside the GitOps repository.

**What the Interviewer Tests:** True GitOps operational maturity rather than treating Argo CD like a fancy `kubectl apply` button.

---

## TF-02 — Terraform & IaC (Senior · Difficulty 4/6)

**Question:** Someone ran a manual change in the Azure portal, and now `terraform plan` wants to destroy and recreate a production AKS node pool or database. Walk through your exact safe recovery steps.

**Short Answer (15–30s):** Stop and NEVER run `apply` blindly. Compare the `plan` diff line by line to see whether the drift is intentional or accidental. If intentional, adopt the live change cleanly in HCL (or `terraform import` / `moved` block) until `plan` shows zero diff; if accidental, review backup/downtime impact before reconciling — and lock down manual portal write access via RBAC/Azure Policy.

**Detailed Answer:** Check Terraform remote state locking (Azure Storage blob lease) and history versioning first. For immutable attributes forcing replacement (`-/+`), investigate `lifecycle { ignore_changes = [...] }` only for genuinely runtime-managed fields (e.g., AKS autoscaled `node_count` or portal-added CostCenter tags managed by Azure Policy!). Enforce `plan` on PR + `apply` only from protected CI/CD with OIDC credentials so engineers stop clicking in Prod.

**Project Connection:** Critical companion to your Terraform multi-environment AKS architecture at Wipro.

**Commands / Config:**
```bash
terraform plan -out=tfplan.binary
terraform show -no-color tfplan.binary | grep -E "will be destroyed|must be replaced"
```

**Follow-up Questions:**
- How do you recover safely if a crashed CI runner leaves a stale Terraform state lock?
- When should you split one giant state file into separate per-layer states (network vs AKS vs apps)?

**Common Mistakes:**
- Running `terraform apply -auto-approve` in CI without inspecting replacement (`-/+`) lines.
- Running `terraform force-unlock` without verifying no other pipeline is actively applying.

**What the Interviewer Tests:** Production state safety, blast-radius thinking, and IaC drift governance.

---

## SEC-02 — DevSecOps & IAM (Senior · Difficulty 4/6)

**Question:** Microsoft Defender for Containers raises a High-severity "Binary Drift / Suspicious curl | sh" alert inside a running production AKS pod. What are your exact first 5 actions?

**Short Answer (15–30s):** Do NOT delete the pod first (that destroys forensic evidence). Quarantine it via a deny-all `NetworkPolicy` or pull its label off the Service selector, preserve logs/image digest/API audit exec history, rotate any secrets/tokens accessible to that pod, then patch the vulnerability and redeploy cleanly with `readOnlyRootFilesystem: true` and signed images.

**Detailed Answer:** Differentiate Shift-Left (Trivy/SonarQube/Fortify), Admission (Kyverno/Gatekeeper), and Runtime (Defender sensor). Pull `CloudProcessEvents` and `CloudAuditEvents` in Log Analytics KQL to see whether an attacker exploited an app RCE or someone ran an unauthorized `kubectl exec`. Check if the pod ServiceAccount held overly broad RBAC or Key Vault access and revoke/rotate immediately.

**Project Connection:** Ties directly to HIPAA runtime security and Defender for Containers triage on AKS.

**Commands / Config:**
```bash
kubectl label pod <POD> -n <NS> quarantined=true
# Apply deny-all NetworkPolicy matching quarantined=true BEFORE deleting!
```

**Follow-up Questions:**
- Why does Trivy scanning in CI NOT eliminate the need for runtime threat detection?
- Which two Kubernetes `securityContext` fields block attackers from writing dropped binaries to rootfs?

**Common Mistakes:**
- Deleting the compromised pod immediately before capturing logs, digest, and exec audit trail.
- Leaving `kubectl exec` open to all developers in production instead of JIT/PIM.

**What the Interviewer Tests:** Real incident-containment instincts and defense-in-depth container security.

---

## K8S-2026-01 — AKS & Kubernetes (Senior · Difficulty 4/6)

**Question:** With community `ingress-nginx` retiring, explain how Kubernetes Gateway API differs from legacy `Ingress` and how you implement a 90/10 canary rollout safely.

**Short Answer (15–30s):** Gateway API separates concerns into `GatewayClass` (infra), `Gateway` (platform TLS/listeners), and `HTTPRoute` (app routing/weights). Unlike annotation-heavy `Ingress`, canary splitting is native typed YAML via `backendRefs[].weight` (e.g., `90` stable, `10` canary), with explicit cross-namespace safety via `ReferenceGrant`.

**Detailed Answer:** In multi-team clusters with 100+ microservices, legacy Ingress let any team break TLS or inject fragile NGINX snippets. With Gateway API, platform teams own `Gateway` certificates/ports and allow-list namespaces via `allowedRoutes`. Developers only manage `HTTPRoute` rules (paths, headers, timeouts, canary weights). When troubleshooting, check `Accepted` and `ResolvedRefs` conditions on `HTTPRoute` — `RefNotPermitted` signals a missing `ReferenceGrant`.

**Project Connection:** High-value 2026 modernization pitch for AKS Ingress upgrades across 100+ microservices.

**Commands / Config:**
```bash
kubectl get gatewayclass,gateway,httproute -A
kubectl describe httproute claims-api-route -n prod-claims
```

**Follow-up Questions:**
- What exact resource allows an `HTTPRoute` in `team-a` to target a `Service` in `shared-auth`?
- How do you pair Gateway API canary weights with automated Prometheus error-rate rollback?

**Common Mistakes:**
- Pasting legacy `nginx.ingress.kubernetes.io/*` annotations onto `HTTPRoute` expecting them to work.
- Forgetting `allowedRoutes.namespaces` selectors on the shared `Gateway` listener.

**What the Interviewer Tests:** Awareness of current 2026 Kubernetes standards and multi-team RBAC design.

---

## K8S-2026-02 — AKS & Kubernetes (Senior · Difficulty 4/6)

**Question:** Why are large AKS/EKS/GKE clusters adopting Cilium powered by eBPF instead of legacy `iptables` kube-proxy, and how do you debug dropped packets with Hubble?

**Short Answer (15–30s):** Legacy `iptables` evaluates linear rule chains (`O(n)`), slowing packet forwarding and rule sync CPU at thousands of Services. Cilium uses kernel-verified eBPF hash maps (`O(1)` lookup), adds L7/FQDN-aware network policies, and provides live packet/DNS drop telemetry via Hubble (`hubble observe --verdict DROPPED`).

**Detailed Answer:** On AKS, **Azure CNI Overlay Powered by Cilium** combines non-exhausting pod CIDRs with eBPF forwarding and identity-based enforcement. When diagnosing timeouts, `hubble observe --namespace <ns> --verdict DROPPED` shows the exact source pod, destination, port, and policy reason without capturing huge raw `tcpdump` files on worker nodes. Watch out for L7 FQDN policies accidentally blocking DNS unless UDP/TCP `53` inspection rules are explicitly allowed.

**Project Connection:** Core 2026 Staff/Platform differentiator extending your AKS networking experience.

**Commands / Config:**
```bash
kubectl exec -n kube-system ds/cilium -- cilium-dbg status --brief
hubble observe --namespace prod-claims --verdict DROPPED --last 50
```

**Follow-up Questions:**
- How does eBPF verify program safety so buggy code cannot panic the Linux kernel?
- What operational trade-offs exist before upgrading a cluster dataplane to Cilium?

**Common Mistakes:**
- Assuming Cilium replaces Kubernetes `NetworkPolicy` completely without auditing existing policies.
- Enabling FQDN egress policies without allowing CoreDNS UDP/TCP port 53.

**What the Interviewer Tests:** Modern Linux kernel networking depth and scalable observability tooling.

---

## K8S-2026-03 — AKS & Kubernetes (Senior · Difficulty 4/6)

**Question:** When does standard Kubernetes HPA fail for Kafka or GPU inference workers, and how do you design KEDA autoscaling safely alongside Argo CD?

**Short Answer (15–30s):** Standard HPA only scales on CPU/memory and cannot scale from `0` to `1`. KEDA connects external triggers (Kafka consumer lag, Service Bus depth, Prometheus queues) to Kubernetes, handles `0 ↔ 1`, generates an HPA for `1 ↔ N`, caps `maxReplicaCount` to Kafka partitions, and pairs with Argo CD via omitted `spec.replicas` or `ignoreDifferences`.

**Detailed Answer:** Always configure `cooldownPeriod` and HPA `scaleDown.stabilizationWindowSeconds` to prevent replica thrashing during bursty queues. Use `TriggerAuthentication` with Entra Workload Identity (`azure-workload`) so zero broker passwords sit inside `ScaledObject` specs. Never attach both a manual HPA and a KEDA `ScaledObject` to the same Deployment — they fight constantly!

**Project Connection:** Bridges your Kafka, GPU AKS, FastAPI, and Argo CD stack into modern event-driven scaling.

**Commands / Config:**
```bash
kubectl get scaledobject,hpa -n prod-events
kubectl logs -n keda deploy/keda-operator --tail=100
```

**Follow-up Questions:**
- Why does KEDA scaling Kafka consumers past the topic partition count waste money?
- How does KEDA combine with `min_count = 0` GPU node pools for FinOps?

**Common Mistakes:**
- Keeping a manual CPU HPA attached alongside KEDA targeting the same Deployment.
- Letting Argo CD `selfHeal: true` reset KEDA-scaled replicas back to Git defaults.

**What the Interviewer Tests:** Event-driven autoscaling mechanics, FinOps awareness, and GitOps coexistence.

---

## AI-02 — AI Platform & APIM (Architect · Difficulty 5/6)

**Question:** You need to self-host an open-weight 8B–13B LLM on an AKS GPU node pool. Why choose vLLM over naive PyTorch serving, how do you estimate VRAM roughly, and how do you cut cold-start time?

**Short Answer (15–30s):** vLLM uses **PagedAttention** (eliminating fragmented KV cache waste) and **continuous batching** (higher GPU throughput and lower TTFT). Estimate FP16/BF16 weights at **~2 GB per billion parameters** plus 30–50% headroom for KV cache — so 8B needs ~24–40 GB GPU, while 13B FP16 needs >24 GB (or 4-bit AWQ quantization). Cut cold starts by pre-staging model weights on cached ReadOnlyMany volumes and keeping pinned digests warm.

**Detailed Answer:** Naive Transformers serving pads batches statically and leaves GPUs starving at 10–20% utilization while latency balloons. Always tune `--max-model-len` and `--gpu-memory-utilization` carefully to prevent startup `CUDA out of memory`. Pair tainted GPU node pools with `nvidia-smi` monitoring, per-team TPM limits in APIM/AI Gateway, and CI/CD golden eval regressions before upgrading weights.

**Project Connection:** Extends your Wipro AKS GPU node-pool model testing and FastAPI AI platform work to 2026 Architect loops.

**Commands / Config:**
```bash
kubectl exec -n ai-platform <VLLM_POD> -- nvidia-smi \
  --query-gpu=name,utilization.gpu,memory.used,memory.total --format=csv
```

**Follow-up Questions:**
- When is Azure AI Foundry pay-per-token cheaper and safer than self-hosted vLLM?
- What trade-off does 4-bit quantization (AWQ/GPTQ) make against BF16?

**Common Mistakes:**
- Ordering a `24 GB` GPU for a `13B` FP16 model forgetting KV cache memory.
- Pulling 16 GB weights from object storage on every single autoscaled pod cold start.

**What the Interviewer Tests:** Real GPU infrastructure economics, memory math, and inference serving literacy.

---

## AI-03 — AI Platform & APIM (Architect · Difficulty 5/6)

**Question:** An internal AI agent uses MCP (Model Context Protocol) tools to read tickets and trigger webhooks. Threat-model the top risks and design concrete DevSecOps guardrails.

**Short Answer (15–30s):** Top risks are **indirect prompt injection** (malicious instructions inside retrieved tickets/PDFs), **confused-deputy ACL bypass**, **excessive agency** (over-broad admin tools), and **SSRF/exfiltration**. Defend by enforcing On-Behalf-Of user JWT scopes, read-only allow-listed tools, strict egress `NetworkPolicy`, human-in-the-loop approval for mutations, `max_steps` caps, and PHI-safe audit logging.

**Detailed Answer:** Never give an LLM agent raw SQL execution or cluster-admin credentials. Separate read tools from mutating tools and verify parameters server-side inside the MCP server — treating *every* model argument and retrieved document as untrusted input. Pair with an AI Gateway (APIM / LiteLLM / Envoy AI Gateway) enforcing JWT validation, TPM caps, content safety filters, and golden eval regression checks in CI.

**Project Connection:** Directly differentiates your Wipro agentic FastAPI + APIM + Keycloak architecture in 2026 security-focused AI loops.

**Follow-up Questions:**
- Why is passing a broad service account inside an MCP server a Confused Deputy flaw?
- Which 3 metrics besides accuracy should gate an LLMOps prompt/model PR?

**Common Mistakes:**
- Relying on "ignore bad instructions" inside the system prompt as a security boundary.
- Logging full raw prompts and member data into Log Analytics for debugging.

**What the Interviewer Tests:** Zero-trust threat modeling applied to emerging agentic/MCP architectures.

---

## PLAT-01 — Terraform & IaC (Lead · Difficulty 5/6)

**Question:** A VP asks whether your company should replace Terraform with Crossplane and deploy Backstage across the engineering org. Give a balanced Staff-level recommendation.

**Short Answer (15–30s):** Keep **Terraform** for foundational infrastructure (VNets, landing zones, AKS, IAM roots) and use **Crossplane** only where continuous K8s-native self-service claims genuinely remove ticket bottlenecks — **never manage the same resource with both**. Adopt **Backstage** only when service sprawl (>50–100 repos) justifies dedicated platform maintenance; otherwise start with clean golden-path template repos.

**Detailed Answer:** Terraform excels at explicit PR-based `plan → apply` blast-radius review for core cloud boundaries. Crossplane excels at Kubernetes-native reconciliation for app-adjacent DBs/queues using approved Compositions enforcing HIPAA tags and private networking. For FinOps, pair OpenCost showback with right-sized pod `requests` from Prometheus rather than chasing resume-driven tool sprawl.

**Project Connection:** Demonstrates Staff/Architect maturity evaluating hype vs operational maintainability.

**Follow-up Questions:**
- What happens if Terraform and Crossplane both manage the same Azure storage account?
- How do you prevent Backstage service catalogs from going stale in 60 days?

**Common Mistakes:**
- Pushing every trendy CNCF tool regardless of team size and maintenance budget.
- Ignoring cost/unit-economics (`cost per 1k requests`) when designing self-service platforms.

**What the Interviewer Tests:** Architectural judgment, simplicity bias, and organizational trade-offs.

---

## MC-01 — Azure & DR (Senior · Difficulty 4/6)

**Question:** Translate an AKS cluster using Azure CNI Overlay, Entra Workload Identity, and Key Vault CSI into **AWS EKS** and **Google Cloud GKE** — and name one major pitfall on each cloud.

**Short Answer (15–30s):** On **EKS**: Amazon VPC CNI (use **Prefix Delegation** to avoid rapid subnet IP exhaustion!), **EKS Pod Identity** (or legacy IRSA), and Secrets Manager/External Secrets. On **GKE**: VPC-native Alias IPs (global VPC, regional subnets), **GKE Workload Identity Federation**, and Secret Manager. Pitfalls: EKS `/24` IP exhaustion + `aws-auth` lockouts; GKE Autopilot billing directly on bloated pod `requests`.

**Detailed Answer:** Global interviews often test multi-cloud reasoning even for Azure specialists. Emphasize what transfers cleanly (Kubernetes API, Helm/Kustomize, Argo CD, OpenTelemetry, Terraform workflow, OPA/Kyverno) versus what stays cloud-native (networking CNI, IAM federation, Private Link vs PrivateLink vs Private Service Connect, provider HCL resources).

**Project Connection:** Closes the #1 gap for global remote Senior DevOps / Platform loops outside pure Microsoft shops.

**Commands / Config:**
```bash
kubectl describe ds aws-node -n kube-system | grep ENABLE_PREFIX_DELEGATION
gcloud container clusters describe prod-gke --region us-central1 --format="value(autopilot.enabled)"
```

**Follow-up Questions:**
- Why is EKS Pod Identity cleaner than legacy IRSA across 10 clusters?
- How does GCP’s global VPC differ from Azure VNets and AWS VPCs?

**Common Mistakes:**
- Trying to build one giant `if var.cloud == "aws"` Terraform wrapper hiding provider differences.
- Assuming EKS pods get detached overlay IPs automatically like Azure CNI Overlay.

**What the Interviewer Tests:** Cross-cloud fluency and deep Kubernetes cloud-provider mechanics.

---

## FINOPS-01 — Azure & DR (Senior · Difficulty 4/6)

**Question:** Your AKS monthly cloud bill jumped 45% even though average cluster CPU utilization sits around 20%. How do you diagnose and cut spend safely without risking Production SLOs?

**Short Answer (15–30s):** Check **requested vs actual** CPU/RAM first — Cluster Autoscaler provisions nodes based on *requests*, not live usage! Deploy **OpenCost** for namespace showback, right-size requests from p95/p99 Prometheus metrics, scale non-prod & GPU pools to `0` off-hours, move stateless CI/batch jobs to Spot VMs, delete orphaned disks/IPs, and audit Log Analytics ingestion volume.

**Detailed Answer:** In regulated healthcare clusters, reliability comes first — never trim Production headroom blindly or turn off audit logs required by HIPAA. Distinguish **infrastructure waste** (over-requested pods, idle dev GPUs, unattached disks) from **observability bloat** (debug-level `ContainerLogV2` spikes) and **AI spend** (uncapped prompts/retries without APIM TPM budgets). Report **unit cost** (e.g., cost per 10k requests) alongside SLO burn rate.

**Project Connection:** Directly connects to your Azure Cost Management work and GPU AKS FinOps talking points.

**Commands / Config:**
```bash
az disk list --query "[?diskState=='Unattached'].{Name:name,SizeGB:diskSizeGb}" -o table
kubectl describe nodes | grep -A 6 "Allocated resources"
```

**Follow-up Questions:**
- Why is switching single-replica Redis or Kafka brokers to Spot VMs unsafe?
- Showback vs chargeback — which should you roll out first inside a large org?

**Common Mistakes:**
- Looking only at average CPU graphs instead of `Allocated resources` (requests).
- Cutting production redundancy or disabling alerting purely to hit a dollar target.

**What the Interviewer Tests:** Practical FinOps engineering balancing cost discipline with production reliability.

---
