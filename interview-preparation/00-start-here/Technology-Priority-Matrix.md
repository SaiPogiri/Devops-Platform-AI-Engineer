# Technology Priority Matrix

Prioritized specifically for **4.5+ yrs Azure DevOps / DevSecOps / Platform Engineering** targeting **Senior, Lead, and Global Multinational** roles.

## Classification Tiers

### 1. Must Learn Now (High Interview ROI · Direct Resume Anchor)
| Technology | Why It Matters Now |
| :--- | :--- |
| **Linux internals & networking (DNS, TCP, TLS, CIDR)** | Tested in almost every screening, SRE, and live debugging loop |
| **AKS & Kubernetes core internals** | Core pillar of your resume; expected at deep troubleshooting level |
| **Azure Architecture & Networking (Private Link, Hub-Spoke, WAF, DR)** | Separates Mid vs Senior/Architect Azure candidates |
| **Terraform (modules, state, locking, `for_each`, drift, testing)** | Universal IaC skill across clouds |
| **GitOps / Argo CD (AppProjects, ApplicationSets, rollbacks, drift)** | Key differentiator on your resume |
| **CI/CD (Jenkins, GitHub Actions, OIDC auth, caching)** | Daily execution & security gate ownership |
| **DevSecOps (Trivy, SAST/SCA, Secret mgmt, Workload ID, HIPAA)** | Growing regulatory emphasis globally |
| **IAM (OAuth2, OIDC, PKCE, JWT, Entra ID, Keycloak/RHBK 26)** | Huge strength on your resume; easy place to lose points if hand-waved |
| **SRE & Observability (SLIs/SLOs, error budgets, Prom/Grafana, RCA)** | Required for Senior DevOps & SRE tracks |
| **Python + Bash automation scripting** | Common practical coding screen |
| **Kafka (KRaft) & Redis architecture** | Directly on your resume from migrations |
| **System Design & Trade-Off Articulation** | Gatekeeper for Senior & Lead leveling |

### 2. Learn Next (Career Multipliers · 3–6 Months)
| Technology | Why It Matters Next |
| :--- | :--- |
| **OpenTelemetry (SDK, Collector, tracing)** | Rapidly becoming the default observability standard |
| **AWS Core (IAM, VPC, EKS, S3, Lambda, CloudWatch)** | Opens ~60–70% more multinational roles |
| **Azure Bicep** | Frequent Azure IaC comparison question |
| **Checkov / Kyverno / OPA Gatekeeper** | Replaces legacy PSP; modern policy-as-code standard |
| **SBOM & Cosign (Supply Chain Security)** | Increasingly required for regulated enterprises |
| **Azure AI Foundry, RAG, MCP, AI Gateway & GPU AKS** | Differentiates you for AI Platform roles |
| **Gateway API** | Successor direction for Kubernetes Ingress |

### 3. Valuable Specialization (Role-Dependent)
| Technology | Target Role Fit |
| :--- | :--- |
| **GCP (GKE, Cloud Run, IAM)** | Multi-cloud / GCP-first employers |
| **eBPF & Cilium** | Senior Kubernetes / Platform / Security roles |
| **Backstage & Crossplane** | Internal Developer Platform (IDP) teams |
| **MLflow, vLLM, LLMOps pipelines** | Dedicated MLOps / AI Infrastructure roles |
| **Istio / Linkerd (Service Mesh)** | High-scale microservices & mTLS-strict enterprises |
| **FinOps** | Cloud Platform Lead / Architect roles |
| **Argo Workflows / Tekton / Dagger** | Specialized CI/CD / ML pipeline teams |

### 4. Optional / Context-Specific
- **HashiCorp Vault** (if moving away from Azure Key Vault / multi-cloud secret broker)
- **Pulumi / OpenTofu** (good awareness for Terraform licensing/alternative questions)
- **Datadog / Dynatrace** (conceptual familiarity alongside Prometheus/New Relic/Azure Monitor)
- **Ansible / Packer** (legacy VM config management awareness; less central in pure K8s shops)

### 5. Low Priority (Do Not Sink Study Weeks Here Now)
- Legacy **Kubenet** deep dives (know only migration path to Azure CNI Overlay/Cilium)
- **Kubernetes PodSecurityPolicy (PSP)** internals (removed in v1.25)
- **Standalone `tfsec`** syntax (merged into Trivy)
- **Kafka ZooKeeper** operational tuning (focus on KRaft & migration path)
- Full-stack frontend frameworks (React/CSS internals) beyond basic build/CI-CD/CSP understanding
