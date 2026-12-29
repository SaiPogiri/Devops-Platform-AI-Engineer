# DevOps, Cloud, Security & AI Platform Glossary

Plain-English definitions tailored for fast interview recall.

| Term | Concise Definition | Why Interviewers Ask |
| :--- | :--- | :--- |
| **ACR** | Azure Container Registry — private managed Docker/OCI image registry. | Image signing, geo-replication, `AcrPull` identity auth. |
| **AKS** | Azure Kubernetes Service — managed Kubernetes with Azure-operated control plane. | Node pool design, networking, upgrades, Workload Identity. |
| **APIM** | Azure API Management — API gateway handling JWT validation, quotas, policies, routing. | Protecting backend microservices and AI endpoints. |
| **Blue/Green** | Running two identical environments and shifting traffic atomically with fast rollback. | Zero-downtime releases vs 2× temporary compute cost. |
| **Canary** | Routing a small % of traffic to a new version before full rollout. | Reduces blast radius; relies on solid SLIs/observability. |
| **CIDR** | Classless Inter-Domain Routing (`10.0.0.0/16`) defining IP address blocks. | Subnet sizing, AKS CNI IP exhaustion prevention. |
| **CSI Driver** | Container Storage Interface — pluggable way to mount storage or Key Vault secrets into pods. | Eliminates hardcoded K8s Secrets. |
| **DAST / SAST / SCA** | Dynamic (runtime), Static (source), and Software Composition (dependencies) security testing. | Defense-in-depth CI/CD gates (Fortify, SonarQube, Black Duck, Trivy). |
| **Drift** | Difference between desired state in Git/Terraform and live cloud/cluster state. | Caught by Argo CD & `terraform plan -refresh-only`. |
| **Error Budget** | Allowed unreliability (`1 - SLO`, e.g., 0.1% ≈ 43.8m/month for 99.9%). | Balances shipping speed vs reliability investments. |
| **GitOps** | Operating deployments declaratively from Git via a pull-based reconciler (Argo CD). | Auditability, fast rollbacks, least-privilege CI. |
| **HIPAA** | US Healthcare data privacy/security regulation protecting PHI. | Encryption, RBAC, audit logging, least privilege, secret hygiene. |
| **HPA** | Horizontal Pod Autoscaler — adjusts pod replica count from CPU/memory/custom metrics. | Requires accurate resource requests to calculate %. |
| **Idempotency** | Repeating an operation produces the same safe state (Terraform, Ansible, APIs). | Critical for safe retries and distributed systems. |
| **JWT / OIDC / OAuth2** | Signed claims token (JWT), identity layer (OIDC), delegated authorization (OAuth2). | Core SSO & API authentication (Entra ID, RHBK 26). |
| **KRaft** | Kafka Raft metadata quorum mode replacing external Apache ZooKeeper. | Simpler ops, faster controller failover, required in Kafka 4.0+. |
| **MTTR / MTTD** | Mean Time to Recover / Mean Time to Detect production incidents. | Primary SRE responsiveness indicators. |
| **OpenTelemetry (OTel)** | Vendor-neutral standard for metrics, logs, and distributed traces. | Avoids vendor lock-in across Azure Monitor/New Relic/Grafana. |
| **PKCE** | Proof Key for Code Exchange — secures OAuth2 Authorization Code flow for public clients. | Prevents authorization code interception. |
| **PSS / PSA** | Pod Security Standards / Admission — built-in replacement for removed PSP. | Enforces baseline/restricted pod hardening natively. |
| **RAG** | Retrieval-Augmented Generation — injects retrieved domain docs (e.g., Azure AI Search) into LLM prompts. | Grounds responses, reduces hallucination, enforces ACLs. |
| **RLS** | Row-Level Security — database-enforced per-user/tenant row access (PostgreSQL/Supabase). | Defense-in-depth authorization at the data layer. |
| **RTO / RPO** | Max acceptable downtime (RTO) and max acceptable data loss (RPO). | Drives backup vs standby vs active-active DR spend. |
| **SBOM** | Software Bill of Materials (SPDX/CycloneDX) listing every package/version in an artifact. | Rapid CVE blast-radius lookup during supply chain incidents. |
| **SLI / SLO / SLA** | Measured indicator (SLI), internal target (SLO), contractual promise (SLA). | Drives burn-rate alerting instead of noisy CPU paging. |
| **Workload Identity** | OIDC federation mapping K8s ServiceAccounts to Entra Managed Identities. | Passwordless cloud access replacing retired AAD Pod Identity. |
