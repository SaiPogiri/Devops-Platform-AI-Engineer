export type SeniorityBand = 'Beginner (L0–L2)' | '4–5 yrs' | 'Senior' | 'Lead' | 'Architect';

export type QuestionTopic =
  | 'Fundamentals & Linux'
  | 'AKS & Kubernetes'
  | 'Azure & DR'
  | 'Terraform & IaC'
  | 'CI/CD & GitOps'
  | 'DevSecOps & IAM'
  | 'Policy & Governance'
  | 'SRE & Observability'
  | 'AI Platform & APIM'
  | 'Migrations & Messaging'
  | 'Wipro & Leadership'
  | 'Side Projects';

export interface SimulatorQuestion {
  id: string;
  topic: QuestionTopic;
  level: SeniorityBand;
  difficulty: 1 | 2 | 3 | 4 | 5 | 6;
  question: string;
  shortAnswer: string;
  detailedAnswer: string;
  projectConnection: string;
  commandsOrConfig?: string;
  followUps: string[];
  commonMistakes: string[];
  whatInterviewerTests: string;
}

export const SIMULATOR_TOPICS: ('All' | QuestionTopic)[] = [
  'All',
  'Fundamentals & Linux',
  'AKS & Kubernetes',
  'Azure & DR',
  'Terraform & IaC',
  'CI/CD & GitOps',
  'DevSecOps & IAM',
  'Policy & Governance',
  'SRE & Observability',
  'AI Platform & APIM',
  'Migrations & Messaging',
  'Wipro & Leadership',
  'Side Projects',
];

export const SENIORITY_BANDS: ('All' | SeniorityBand)[] = [
  'All',
  'Beginner (L0–L2)',
  '4–5 yrs',
  'Senior',
  'Lead',
  'Architect',
];

export const SIMULATOR_QUESTIONS: SimulatorQuestion[] = [
  {
    id: 'aks-01',
    topic: 'AKS & Kubernetes',
    level: '4–5 yrs',
    difficulty: 3,
    question:
      'A production microservice pod in AKS keeps entering CrashLoopBackOff with exit code 137. Walk through your exact investigation and fix.',
    shortAnswer:
      'Exit code 137 usually means SIGKILL—most commonly cgroup OOMKilled when the container crosses its memory limit. I inspect pod events, previous container logs, and resource metrics before adjusting limits, JVM heap sizing, or probing for a memory leak.',
    detailedAnswer:
      'First verify blast radius (one replica vs whole deployment) and recent rollouts. Run `kubectl describe pod` to confirm `Reason: OOMKilled` and `Exit Code: 137`. Check `kubectl logs --previous` and historical memory curves in Prometheus/Azure Monitor. For Java workloads, confirm `-XX:MaxRAMPercentage` leaves headroom for metaspace and native memory below `limits.memory`. If it is a leak, capture diagnostics before bumping limits blindly. Also check whether an aggressive `livenessProbe` caused a kill loop during slow startup.',
    projectConnection:
      'At Wipro, I troubleshoot pod memory, disk, and networking bottlenecks across 100+ microservices on AKS, including Java web apps modernized from Java 8 to Java 21 / Tomcat 10.',
    commandsOrConfig: `kubectl describe pod <pod> -n <ns>\nkubectl logs <pod> -n <ns> --previous --tail=200\nkubectl top pod <pod> -n <ns> --containers`,
    followUps: [
      'What is the difference between exit code 137 and exit code 143?',
      'Why might you set CPU requests without a CPU limit in latency-sensitive services?',
    ],
    commonMistakes: [
      'Blindly doubling memory limits without checking if there is a memory leak.',
      'Checking current logs instead of `--previous` after a container restart.',
      'Putting downstream DB checks inside `livenessProbe`.',
    ],
    whatInterviewerTests:
      'Whether you diagnose Linux cgroup OOM mechanics methodically rather than guessing and restarting pods.',
  },
  {
    id: 'aks-02',
    topic: 'AKS & Kubernetes',
    level: 'Senior',
    difficulty: 4,
    question:
      'Compare Azure CNI, Azure CNI Overlay, and legacy Kubenet for an AKS cluster running 100+ microservices. Why does that decision matter long-term?',
    shortAnswer:
      'Flat Azure CNI assigns every pod a VNet IP, which simplifies direct pod routing but risks subnet IP exhaustion at scale. Azure CNI Overlay (or Powered by Cilium) decouples pod CIDRs from VNet IPs, avoiding exhaustion and scaling far more cleanly. Kubenet is legacy/deprecated for new clusters.',
    detailedAnswer:
      'In flat Azure CNI, you have to pre-calculate `maxPods × nodes + surge nodes` inside your VNet subnet, which hurts when running dense microservice clusters or blue/green upgrades in enterprise hub-and-spoke networks with tight IP space. Overlay uses private cluster pod CIDRs routed inside the node network while keeping Azure infrastructure integration. Cilium adds eBPF dataplane performance and richer observability/NetworkPolicy enforcement. Also confirm which plugin runs in your Wipro clusters before referencing it (`[VERIFY WITH USER]`).',
    projectConnection:
      'Relevant directly to scaling multi-environment AKS clusters for 100+ microservices and resolving pod networking bottlenecks at Wipro.',
    followUps: [
      'How do you size subnets when planning node pool upgrades (maxSurge)?',
      'What breaks if CoreDNS pods share a user node pool with bursty Java services?',
    ],
    commonMistakes: [
      'Forgetting surge nodes during AKS upgrades double subnet IP consumption temporarily.',
      'Recommending Kubenet for greenfield enterprise clusters.',
    ],
    whatInterviewerTests:
      'Capacity planning, VNet IP math, and awareness of current vs deprecated AKS networking options.',
  },
  {
    id: 'aks-03',
    topic: 'DevSecOps & IAM',
    level: 'Senior',
    difficulty: 4,
    question:
      'Explain how Azure Workload Identity and the Secrets Store CSI Driver eliminate plaintext Kubernetes secrets. What fails when pods cannot mount secrets?',
    shortAnswer:
      'Workload Identity federates a Kubernetes ServiceAccount OIDC token with a Microsoft Entra Managed Identity so pods obtain short-lived Azure tokens with zero stored client secrets. The CSI driver mounts Key Vault secrets directly into the pod filesystem. Common failures stem from mismatched federated subjects, missing `use: "true"` labels, RBAC gaps, or Private Endpoint DNS issues.',
    detailedAnswer:
      'When the pod starts, the mutating webhook injects the federated token path and Entra env vars if the pod carries `azure.workload.identity/use: "true"`. The CSI driver uses that identity to fetch secrets from Key Vault. Eliminating static Service Principal secrets reduces blast radius and strengthens HIPAA audit posture. On failure, inspect `SecretProviderClass`, pod events, CSI driver/provider logs, federated credential `issuer`/`subject` (`system:serviceaccount:<ns>:<sa>`), and Key Vault RBAC (`Key Vault Secrets User`).',
    projectConnection:
      'Directly mirrors Wipro experience centralizing Kubernetes secrets in Azure Key Vault using the Secrets Store CSI Driver and passwordless Workload Identity.',
    commandsOrConfig: `kubectl describe secretproviderclass <spc> -n <ns>\nkubectl logs -n kube-system -l app=secrets-store-provider-azure --tail=100`,
    followUps: [
      'What happens to already-running pods if Key Vault has a brief outage?',
      'How do you rotate a secret and make the application pick it up without manual restarts?',
    ],
    commonMistakes: [
      'Confusing retired `aad-pod-identity` with modern OIDC Workload Identity.',
      'Syncing secrets back into plain Kubernetes `Secret` objects unnecessarily when file mounts suffice.',
    ],
    whatInterviewerTests:
      'End-to-end understanding of OIDC federation, secret lifecycle, and HIPAA-aligned least privilege.',
  },
  {
    id: 'gitops-01',
    topic: 'CI/CD & GitOps',
    level: 'Senior',
    difficulty: 4,
    question:
      'Why choose pull-based Argo CD GitOps over running `kubectl apply` directly from Jenkins? And with auto-sync enabled, what stops a bad change from breaking Production?',
    shortAnswer:
      'Argo CD removes cluster-admin credentials from CI, continuously detects drift, makes Git the single audit trail, and simplifies rollback via `git revert`. Auto-sync is made safe through branch protection, PR approvals, CI security gates, staged env promotion (Dev→QA→UAT→Pre-Prod→Prod), sync windows, health checks, and manual sync gates for prod if policy requires.',
    detailedAnswer:
      'With push-based Jenkins deploys, CI needs network line-of-sight and write credentials to production clusters, and nothing warns you if someone runs `kubectl edit` out-of-band. Argo CD pulls desired state from Git, runs inside the cluster, reconciles drift automatically (with optional `selfHeal`), and surfaces exact resource diffs. Production guardrails include immutable image tags, GitHub branch protection, SonarQube/Fortify/Black Duck gates in CI, health-gated progressive rollouts, and optional manual prod promotion PRs.',
    projectConnection:
      'At Wipro, moving to Argo CD GitOps with auto-sync, rollback, and drift detection sustained 99.9% weekly production release reliability.',
    followUps: [
      'When would you intentionally disable `selfHeal` or `prune` in production?',
      'How do you handle fields mutated dynamically by HPA so Argo CD does not flap `OutOfSync`?',
    ],
    commonMistakes: [
      'Treating auto-sync as "push straight to prod with zero review".',
      'Using `:latest` image tags in GitOps manifests.',
    ],
    whatInterviewerTests:
      'Security boundary awareness, drift management, and real release governance.',
  },
  {
    id: 'tf-01',
    topic: 'Terraform & IaC',
    level: 'Senior',
    difficulty: 4,
    question:
      'With 100+ microservices across 5 environments, how do you design Terraform state and module structure so one bad `apply` cannot break all environments?',
    shortAnswer:
      'Split state by environment and blast radius (networking/foundation vs AKS platform vs shared data vs apps), store remote state in versioned Azure Blob Storage with locking, pin provider/module versions, enforce CI-only plan/apply with PR approvals, and use `prevent_destroy` on stateful resources.',
    detailedAnswer:
      'A single monolithic state file creates slow plans, high locking contention, and catastrophic blast radius. Layering state (e.g., `core-network`, `shared-security`, `aks-platform`) lets teams iterate safely. Remote state in Azure Storage with soft delete + blob versioning recovers from corruption. Prefer `for_each` over `count` for keyed resources so deleting one item does not force recreation of subsequent indexed items. Run `terraform plan -refresh-only` periodically for drift visibility.',
    projectConnection:
      'At Wipro, I architected and scaled multi-environment AKS clusters with Terraform across Dev, QA, UAT, Pre-Prod, and Prod (`[VERIFY WITH USER]` exact repo/state layout).',
    followUps: [
      'When do you use `moved {}` blocks vs `terraform state mv`?',
      'How would you explain Terraform vs Azure Bicep to a VP choosing an Azure standard?',
    ],
    commonMistakes: [
      'Putting all 5 environments into a single Terraform state file.',
      'Running `terraform apply` from developer laptops with stale state.',
      'Using `terraform force-unlock` without confirming no CI run is active.',
    ],
    whatInterviewerTests:
      'Production IaC maturity, blast-radius isolation, and safe state recovery discipline.',
  },
  {
    id: 'mig-01',
    topic: 'Migrations & Messaging',
    level: 'Lead',
    difficulty: 5,
    question:
      'How do you approach a zero-downtime migration like Keycloak v14 to RHBK 26 or Kafka ZooKeeper to KRaft? What is your safety checklist before cutover?',
    shortAnswer:
      'I treat stateful/identity migrations as staged, reversible changes: read official upgrade guides for breaking changes (WildFly→Quarkus for RHBK, quorum bridge for KRaft), rehearse on a prod-like clone, preserve issuer/token or partition compatibility, define objective rollback triggers, validate under real traffic, and keep the old path ready until soak completes.',
    detailedAnswer:
      'Keycloak v14 (WildFly) → RHBK 26 (Quarkus) changes configuration flags, container runtime, themes/SPIs, and DB schemas — test every realm, client, OIDC claim, and JWKS signature path in UAT first. For Kafka ZooKeeper → KRaft, verify metadata migration compatibility, monitor controller quorum health, under-replicated partitions, and consumer lag throughout cutover. Never tie two irreversible migrations into the same release window.',
    projectConnection:
      'Directly grounded in Wipro zero-downtime migrations: Keycloak v14 → RHBK 26, Kafka ZooKeeper → KRaft, and on-prem Redis → Azure Cache for Redis (`[VERIFY WITH USER]` exact cutover details).',
    followUps: [
      'What happens to existing user JWTs if the signing key or `iss` URL changes during cutover?',
      'In Kafka, why does increasing consumers beyond the partition count not reduce lag?',
    ],
    commonMistakes: [
      'Skipping a dry-run migration against sanitized production-shaped data.',
      'Defining no rollback boundary ("point of no return").',
    ],
    whatInterviewerTests:
      'Risk engineering, rollback thinking, and deep familiarity with stateful upgrades.',
  },
  {
    id: 'sre-01',
    topic: 'SRE & Observability',
    level: 'Senior',
    difficulty: 4,
    question:
      'How do you design SLI/SLO alerting to reduce alert fatigue and lower MTTR without missing real user-facing outages?',
    shortAnswer:
      'Alert on user-visible symptoms (error rate, latency, saturation via error-budget burn rates) rather than noisy static CPU thresholds. Route fast-burn alerts to paging and slow-burn alerts to tickets, pair every alert with a runbook link, and correlate metrics, logs, and traces via structured context.',
    detailedAnswer:
      'Define SLIs from the user boundary (e.g., % of APIM/Ingress requests returning non-5xx within latency budget). A single 99.9% SLO gives a ~43.8-minute monthly error budget. Multi-window burn-rate alerts detect real incidents rapidly while ignoring brief blips. Review noisy alerts in blameless postmortems and delete or retune any alert that triggers without human action.',
    projectConnection:
      'At Wipro, I built observability dashboards and SLI/SLO alerts across Prometheus, Grafana, Azure Monitor, Application Insights, Log Analytics, and New Relic, and led incident response + structured RCA.',
    followUps: [
      'How would adding OpenTelemetry improve cross-service root cause analysis?',
      'How do you separate an SLA from an SLO when talking to stakeholders?',
    ],
    commonMistakes: [
      'Paging engineers whenever CPU hits 80% for 2 minutes even when users see zero errors.',
      'Confusing internal SLO targets with external contractual SLAs.',
    ],
    whatInterviewerTests:
      'Practical SRE maturity—reliability economics over dashboard hoarding.',
  },
  {
    id: 'ai-01',
    topic: 'AI Platform & APIM',
    level: 'Architect',
    difficulty: 5,
    question:
      'How do you securely expose Azure AI Foundry and FastAPI agentic workloads to enterprise users while controlling latency, cost, and abuse?',
    shortAnswer:
      'Place Azure APIM in front of FastAPI/AI Foundry to enforce JWT validation, claims verification, tenant-aware rate/token quotas, and audit logging. Isolate GPU-enabled AKS node pools with taints/tolerations and autoscale rules, manage secrets via Key Vault + Workload Identity, and add fallback/timeout guardrails for upstream LLM hiccups.',
    detailedAnswer:
      'Never let browsers or untrusted callers hit model endpoints directly. Enforce identity through Keycloak/RHBK or Entra ID, verify claims at APIM, strip sensitive data/PHI before prompts leave HIPAA boundaries, and track token/latency telemetry per consumer. Use dedicated tainted GPU pools with scale-to-zero or schedule rules when idle so test GPUs do not silently burn budget 24/7. Add timeouts, bounded retries, caching, and deterministic fallbacks.',
    projectConnection:
      'Combines Wipro (Azure AI Foundry + FastAPI behind APIM + Keycloak on GPU AKS) and personal prototype Vochr (multi-provider fallback Groq → Workers AI → OpenRouter → offline with 5s timeout, 20 req/min limit, and 3-min cache).',
    followUps: [
      'How do you mitigate prompt injection when an agent calls internal tools or APIs?',
      'Compare Azure AI Foundry, AWS Bedrock, and Google Vertex AI from a platform engineer perspective.',
    ],
    commonMistakes: [
      'Leaving GPU node pools running 24/7 for testing workloads.',
      'Using unbounded retries on LLM APIs, multiplying token cost during outages.',
    ],
    whatInterviewerTests:
      'Whether you treat AI workloads with the same security, cost, and reliability rigor as core production systems.',
  },
  {
    id: 'dr-01',
    topic: 'Azure & DR',
    level: 'Architect',
    difficulty: 5,
    question:
      'Walk through designing multi-region failover and disaster recovery on Azure for a HIPAA-regulated platform. How do RTO and RPO drive your architecture?',
    shortAnswer:
      'RTO (acceptable downtime) and RPO (acceptable data loss) dictate whether you use Backup & Restore, Pilot Light, Warm Standby, or Active-Active. Azure Traffic Manager (or Front Door) handles DNS/global failover, while data replication, ACR geo-replication, Key Vault recovery, and regular game-day failover tests make DR real rather than theoretical.',
    detailedAnswer:
      'Stateless AKS workloads are easy to redeploy via Terraform + Argo CD; stateful data (databases, Redis, Kafka messages, Key Vault secrets) and external egress/whitelisting are where DR actually fails. Pair Azure Traffic Manager priority routing with health probes, keep regional Terraform configs symmetric, configure Azure Backup with immutability/geo-redundancy where HIPAA requires, and validate failover runbooks quarterly so DNS TTLs, Private DNS links, and cert bindings work under pressure.',
    projectConnection:
      'At Wipro, I engineered multi-region failover and disaster recovery using Azure Traffic Manager and Azure Backup alongside Azure Cost Management.',
    followUps: [
      'When would you pick Azure Front Door instead of Azure Traffic Manager?',
      'What hidden DNS TTL or connection-caching issues slow real Traffic Manager failovers?',
    ],
    commonMistakes: [
      'Designing multi-region AKS without checking how stateful databases and identity fail over.',
      'Never running an actual failover drill to measure real RTO.',
    ],
    whatInterviewerTests:
      'Systems-level realism about stateful DR, cost trade-offs, and compliance evidence.',
  },
  {
    id: 'lead-01',
    topic: 'Wipro & Leadership',
    level: 'Lead',
    difficulty: 4,
    question:
      'You lead 4 engineers on a regulated platform. Tell me about a time you balanced release speed, security compliance, and team sustainability.',
    shortAnswer:
      'Lead with context (HIPAA Medicare Advantage platform, 100+ microservices), explain the competing pressure (release urgency vs security gate or reliability risk), describe the collaborative trade-off you drove across your 4 engineers and stakeholders, and share the concrete outcome without exaggerating.',
    detailedAnswer:
      'Use STAR strictly backed by a real memory from your Wipro tenure (`[VERIFY WITH USER]`: pick one exact sprint/release example!). Highlight how you avoid being a "Department of No": automate checks early in CI (SonarQube/Fortify/Black Duck), document exceptions with expiration and risk acceptance rather than silent bypasses, split ownership clearly across the 4 engineers, and run blameless retros so the team gets faster over time.',
    projectConnection:
      'Directly grounded in Wipro Senior DevOps Engineer role leading 4 engineers across sprint planning, design reviews, vendor/client coordination, and production releases.',
    followUps: [
      'How do you mentor junior DevOps engineers who are new to Kubernetes debugging?',
      'How do you handle a vendor or stakeholder pushing to skip a security gate before a deadline?',
    ],
    commonMistakes: [
      'Saying "I did everything myself" instead of showing delegation and team growth.',
      'Giving a vague hypothetical instead of a grounded real example.',
    ],
    whatInterviewerTests:
      'Senior/Lead judgment, calm stakeholder negotiation, and people leadership.',
  },
  {
    id: 'side-01',
    topic: 'Side Projects',
    level: '4–5 yrs',
    difficulty: 3,
    question:
      'Your resume notes Spotin, Vochr, and AquaV are AI-coded. What did you personally engineer and what DevOps lessons carried over?',
    shortAnswer:
      'I am transparent that AI tools generated the application code. My engineering ownership was product definition, system boundaries, free-tier hosting architecture, GitHub Actions CI/CD pipelines, security/privacy basics (CSP, RLS, secret separation, Keystore encryption), and testing on physical Android devices.',
    detailedAnswer:
      'Concrete examples interviewers love: in **Spotin**, 7 pinned GitHub Actions workflows, unified Cloudflare Worker (`static + /api/*`), smoke tests, R8 APK releases, strict CSP, and public-only client keys. In **Vochr**, Postgres RLS + isolated coupon table, DPDP Act 2023 alignment, multi-provider AI fallback chain (5s timeout, rate limit, cache), daily keepalive cron, and 49/49 Vitest tests. In **AquaV**, offline parity between Web IndexedDB and Android Room SQLite via shared JSON seeds, plus excluding `.apk` from the Workbox SPA fallback so downloads actually work.',
    projectConnection:
      'Cleanly separates commercial Wipro experience from independent AI-assisted prototyping while showcasing real DevOps judgment.',
    followUps: [
      'What breaks first if Vochr or Spotin suddenly received 10,000 concurrent users?',
      'Why pin GitHub Actions by SHA/version instead of floating `@main` tags?',
    ],
    commonMistakes: [
      'Trying to hide AI assistance or pretending you hand-wrote every line of Kotlin/React.',
      'Pitching personal prototypes as enterprise production systems.',
    ],
    whatInterviewerTests:
      'Integrity, AI-era engineering judgment, and end-to-end delivery instinct.',
  },
  {
    id: 'beg-01',
    topic: 'Fundamentals & Linux',
    level: 'Beginner (L0–L2)',
    difficulty: 1,
    question:
      'A user says "the website is down!" Explain in plain English how you check whether the problem is DNS, network connectivity, the server process, or application code.',
    shortAnswer:
      'Work step by step from the user toward the app: check DNS resolution (`nslookup`/`dig`), network reachability and TLS/HTTP status (`curl -v`), whether the server process/service is listening (`systemctl status` and `ss -tulnp`), and finally the application logs.',
    detailedAnswer:
      'Start by checking if everyone sees the error or just one user. Test DNS to confirm the domain resolves to the right IP. Run `curl -i https://site` to inspect the HTTP code: timeout points to firewall/network, `502`/`503` means reverse proxy cannot reach the app, `500` points to an app bug or failed DB call, and SSL errors point to an expired certificate. On the server, inspect service status, disk (`df -h`), RAM (`free -h`), and recent logs (`journalctl -u app -n 50`).',
    projectConnection:
      'Foundation for every real production triage runbook before jumping into Kubernetes or cloud tools.',
    commandsOrConfig: `dig example.com\ncurl -iv https://example.com\nsystemctl status nginx\njournalctl -u nginx -n 50`,
    followUps: [
      'What is the difference between HTTP 401 and HTTP 403?',
      'What happens if a server disk hits 100% full?',
    ],
    commonMistakes: [
      'Immediately restarting the server before reading logs (losing useful clues).',
      'Confusing DNS failure with an application crash.',
    ],
    whatInterviewerTests:
      'Structured bottom-up troubleshooting habits and clear communication.',
  },
  {
    id: 'beg-02',
    topic: 'Fundamentals & Linux',
    level: 'Beginner (L0–L2)',
    difficulty: 2,
    question:
      'Explain Docker images vs. containers to a non-technical teammate, and describe what you check first when a container exits immediately after `docker run`.',
    shortAnswer:
      'An image is a read-only recipe/blueprint (app code + runtime + libraries). A container is a live running copy created from that image. If a container exits right away, check `docker ps -a` for the exit code and `docker logs <container>` for the crash error.',
    detailedAnswer:
      'One Docker image can launch dozens of identical containers. Containers stop immediately for two classic beginner reasons: either the startup command finished (no foreground process running, e.g., exit code `0`), or the app threw an error/missing environment variable (non-zero exit code like `1` or `127`). Use `docker ps -a`, `docker logs <id>`, and `docker inspect <id>` to inspect exact command, env vars, and exit code.',
    projectConnection:
      'Core L2 skill leading into Kubernetes Pods, CrashLoopBackOff, and CI/CD container builds.',
    commandsOrConfig: `docker ps -a\ndocker logs <container-id>\ndocker inspect <container-id> --format='{{.State.ExitCode}} {{.State.Error}}'`,
    followUps: [
      'Why should you copy `requirements.txt` before `COPY . .` in a Dockerfile?',
      'Why avoid running containers as the `root` user?',
    ],
    commonMistakes: [
      'Running `docker ps` without `-a` and thinking the container "disappeared".',
      'Treating a container like a permanent VM that stores important database files inside its writable layer.',
    ],
    whatInterviewerTests:
      'Mental model clarity around immutable packaging and basic container debugging.',
  },
  {
    id: 'pol-01',
    topic: 'Policy & Governance',
    level: 'Senior',
    difficulty: 4,
    question:
      'Compare preventive, detective, and corrective policies in Kubernetes and Azure. How do you roll out a strict new admission policy without causing a production outage?',
    shortAnswer:
      'Preventive blocks bad requests before persistence (PSA `enforce`, Kyverno `Enforce`, Azure Policy `Deny`), detective alerts on existing/new violations (`Audit`, `PolicyReport`), and corrective auto-remediates (`mutate`, `DeployIfNotExists`). Always roll out safely: Unit test → CI dry-run → Cluster Audit (1–2 weeks) → Warn → Enforce progressively with tracked time-bound exemptions.',
    detailedAnswer:
      'Never jump straight from authoring a Rego/Kyverno rule to cluster-wide `Enforce`. Run unit tests (`kyverno test` / `gator verify`), deploy in `Audit`/`dryrun` mode to build an inventory of legacy offenders, share violation dashboards with owning teams, switch to `warn` so CI/kubectl shows upcoming blocks, then promote `Sandbox → Dev → UAT → Prod` namespace by namespace. Always exclude `kube-system` and webhook namespaces so admission failures cannot deadlock the cluster.',
    projectConnection:
      'Directly ties together Module 23 (Policy & Governance University) and Scenario 4 (security policy blocking prod deploy).',
    commandsOrConfig: `kubectl get policyreport -A\nkubectl get constrainttemplates\nkubectl patch clusterpolicy <name> --type=merge -p '{"spec":{"validationFailureAction":"Audit"}}'`,
    followUps: [
      'Why can mutating webhooks cause perpetual Argo CD OutOfSync drift?',
      'What must every approved policy exemption record include?',
    ],
    commonMistakes: [
      'Forgetting to exclude `kube-system` / webhook namespaces with `failurePolicy: Fail`.',
      'Disabling the entire policy engine permanently during a P1 instead of issuing a narrow scoped exemption.',
    ],
    whatInterviewerTests:
      'Risk-managed DevSecOps governance that balances security enforcement with platform reliability.',
  },
  {
    id: 'pol-02',
    topic: 'Policy & Governance',
    level: 'Lead',
    difficulty: 5,
    question:
      'A `ValidatingWebhookConfiguration` or Kyverno policy is blocking an urgent P1 production hotfix. Walk through your exact technical and governance response.',
    shortAnswer:
      'Do not turn off the entire policy engine cluster-wide. Confirm the exact rule and violation, apply the narrowest temporary unblock (a time-bound `PolicyException` scoped strictly to that Deployment/digest or revert just that single rule to `Audit`), obtain documented SecOps/Lead approval with an incident ticket, restore service, then fix the underlying pipeline/manifest issue and re-enable `Enforce`.',
    detailedAnswer:
      'Speed matters during P1s, but silent governance bypasses create audit failures in HIPAA/PCI environments. First pull the exact denial message from ReplicaSet events or webhook logs. If the hotfix image simply missed signing due to a CI outage, issue a 24-hour `PolicyException` tied to that exact namespace, Deployment name, and image SHA — with an automatic expiry alert. If the policy itself had a bug affecting multiple namespaces, revert that single policy to `Audit` via GitOps PR and follow up with a regression unit test.',
    projectConnection:
      'Essential Lead/Principal judgment in regulated healthcare/FinTech environments.',
    followUps: [
      'How do native CEL `ValidatingAdmissionPolicy` rules reduce webhook deadlock risk?',
      'How do you audit break-glass usage after an incident closes?',
    ],
    commonMistakes: [
      'Running `kubectl delete validatingwebhookconfiguration` blindly as the default response.',
      'Leaving emergency exemptions active forever with no expiration date.',
    ],
    whatInterviewerTests:
      'Calm crisis judgment, blast-radius minimization, and auditability under pressure.',
  },
  {
    id: 'trbl-01',
    topic: 'SRE & Observability',
    level: 'Senior',
    difficulty: 4,
    question:
      'An external partner reports TLS certificate errors on your HTTPS API, yet all Kubernetes pods are `Running 1/1` with green internal health checks. Walk through triage and prevention.',
    shortAnswer:
      'Internal HTTP probes bypass external TLS termination. Inspect the live external certificate via `openssl s_client`, identify the terminating layer (CDN/App Gateway/Ingress/cert-manager), check renewal logs (`cert-manager` challenges or Key Vault IAM), restore a valid cert immediately, and add external blackbox SSL-expiry alerting (`< 30d` warn, `< 7d` page).',
    detailedAnswer:
      'Run `echo | openssl s_client -servername api.example.com -connect api.example.com:443 2>/dev/null | openssl x509 -noout -dates -issuer` to verify expiry and chain. Check whether DNS-01 credentials expired, HTTP-01 `/.well-known/acme-challenge/` was blocked by a new WAF or `NetworkPolicy`, or Ingress failed to hot-reload the renewed Secret. Never treat internal `/healthz` as proof that external customers can connect securely.',
    projectConnection:
      'Directly grounded in Scenario 5 (expired TLS certificate outage) and SRE observability standards.',
    commandsOrConfig: `echo | openssl s_client -servername api.example.com -connect api.example.com:443 2>/dev/null | openssl x509 -noout -dates -issuer\nkubectl get certificate,certificaterequest,order,challenge -A`,
    followUps: [
      'How do you safely handle intermediate CA chain issues vs expiry issues?',
      'Why alert at both 30 days and 7 days instead of only 24 hours before expiry?',
    ],
    commonMistakes: [
      'Relying only on internal HTTP liveness probes to verify public HTTPS availability.',
      'Checking only Kubernetes Secrets when TLS actually terminates on Azure Application Gateway or CDN.',
    ],
    whatInterviewerTests:
      'End-to-end traffic path awareness and proactive blackbox monitoring discipline.',
  },
];
