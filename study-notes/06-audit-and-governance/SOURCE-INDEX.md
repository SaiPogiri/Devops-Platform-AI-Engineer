# Official Source Index

> **Rule:** Official vendor and standards documentation take precedence over blog posts. Do **not** add unverified URLs, fabricated article titles, or invented certification requirements.

Last verified catalog update: **2026-12-29**

## 1. Cloud Platforms

### Microsoft Azure & Microsoft Learn
- Azure Documentation Hub: https://learn.microsoft.com/en-us/azure/
- Azure Kubernetes Service (AKS): https://learn.microsoft.com/en-us/azure/aks/
- AKS Baseline Architecture: https://learn.microsoft.com/en-us/azure/architecture/reference-architectures/containers/aks/baseline-aks
- AKS Workload Identity: https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview
- AKS Secrets Store CSI Driver (Key Vault): https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-driver
- AKS GPU Node Pools: https://learn.microsoft.com/en-us/azure/aks/gpu-cluster
- Azure Container Registry (ACR): https://learn.microsoft.com/en-us/azure/container-registry/
- Microsoft Defender for Containers: https://learn.microsoft.com/en-us/azure/defender-for-cloud/defender-for-containers-introduction
- Azure Key Vault: https://learn.microsoft.com/en-us/azure/key-vault/
- Azure API Management (APIM): https://learn.microsoft.com/en-us/azure/api-management/
- Azure APIM AI Gateway Capabilities: https://learn.microsoft.com/en-us/azure/api-management/genai-gateway-capabilities
- APIM `llm-token-limit` Policy: https://learn.microsoft.com/en-us/azure/api-management/llm-token-limit-policy
- APIM `llm-semantic-cache-lookup` Policy: https://learn.microsoft.com/en-us/azure/api-management/llm-semantic-cache-lookup-policy
- APIM `llm-emit-token-metric` Policy: https://learn.microsoft.com/en-us/azure/api-management/llm-emit-token-metric-policy
- Azure Application Gateway: https://learn.microsoft.com/en-us/azure/application-gateway/
- Azure Traffic Manager: https://learn.microsoft.com/en-us/azure/traffic-manager/
- Azure Front Door: https://learn.microsoft.com/en-us/azure/frontdoor/
- Azure Cache for Redis: https://learn.microsoft.com/en-us/azure/azure-cache-for-redis/
- Azure Backup: https://learn.microsoft.com/en-us/azure/backup/
- Azure Monitor & Log Analytics: https://learn.microsoft.com/en-us/azure/azure-monitor/
- Azure AI Foundry: https://learn.microsoft.com/en-us/azure/ai-foundry/
- Azure AI Search: https://learn.microsoft.com/en-us/azure/search/
- Microsoft Entra ID: https://learn.microsoft.com/en-us/entra/identity/
- Azure Well-Architected Framework: https://learn.microsoft.com/en-us/azure/well-architected/
- Azure Cloud Adoption Framework (Landing Zones): https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ready/landing-zone/
- Azure DevOps Documentation: https://learn.microsoft.com/en-us/azure/devops/
- Azure Certifications Portal: https://learn.microsoft.com/en-us/credentials/browse/

### Amazon Web Services (AWS)
- AWS Documentation: https://docs.aws.amazon.com/
- Amazon EKS User Guide: https://docs.aws.amazon.com/eks/
- AWS Well-Architected Framework: https://docs.aws.amazon.com/wellarchitected/
- Amazon Bedrock: https://docs.aws.amazon.com/bedrock/

### Google Cloud (GCP)
- Google Cloud Documentation: https://cloud.google.com/docs
- Google Kubernetes Engine (GKE): https://cloud.google.com/kubernetes-engine/docs
- Vertex AI Documentation: https://cloud.google.com/vertex-ai/docs
- Google Cloud Skills Boost: https://www.cloudskillsboost.google/

---

## 2. Containers, Kubernetes & CNCF

- Kubernetes Official Documentation: https://kubernetes.io/docs/home/
- Kubernetes Troubleshooting Guide: https://kubernetes.io/docs/tasks/debug/
- Kubernetes Pod Security Standards: https://kubernetes.io/docs/concepts/security/pod-security-standards/
- Kubernetes Gateway API: https://gateway-api.sigs.k8s.io/
- Docker Official Documentation: https://docs.docker.com/
- Helm Documentation: https://helm.sh/docs/
- Argo CD Documentation: https://argo-cd.readthedocs.io/en/stable/
- CNCF Landscape & Projects: https://www.cncf.io/projects/
- Cilium Documentation (eBPF / Networking): https://docs.cilium.io/
- Kyverno Documentation (Policy as Code): https://kyverno.io/docs/
- Kyverno Verify Images Policy: https://kyverno.io/docs/writing-policies/verify-images/
- Open Policy Agent (OPA) / Gatekeeper: https://open-policy-agent.github.io/gatekeeper/website/docs/
- Crossplane Documentation: https://docs.crossplane.io/
- Backstage Documentation (IDP): https://backstage.io/docs/overview/what-is-backstage/

---

## 3. Infrastructure as Code & CI/CD

- HashiCorp Terraform Documentation: https://developer.hashicorp.com/terraform/docs
- Terraform AzureRM Provider: https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs
- Azure Bicep Documentation: https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/
- Jenkins Documentation: https://www.jenkins.io/doc/
- GitHub Actions Documentation: https://docs.github.com/en/actions

---

## 4. Security, Identity & Compliance

- OWASP Top 10: https://owasp.org/www-project-top-ten/
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
- Keycloak Documentation: https://www.keycloak.org/documentation
- Red Hat Build of Keycloak (RHBK) Documentation: https://docs.redhat.com/en/documentation/red_hat_build_of_keycloak/
- Trivy Documentation (Aqua Security): https://trivy.dev/
- Trivy SBOM Generation & Scanning: https://trivy.dev/latest/docs/supply-chain/sbom/
- Sigstore & Cosign Documentation: https://docs.sigstore.dev/
- Checkov Documentation: https://www.checkov.io/
- SonarQube Documentation: https://docs.sonarsource.com/sonarqube-server/latest/
- HHS HIPAA Security Rule Overview (US Healthcare): https://www.hhs.gov/hipaa/for-professionals/security/index.html

---

## 5. Observability, Reliability, Messaging & Programming

- Prometheus Documentation: https://prometheus.io/docs/introduction/overview/
- Grafana Documentation: https://grafana.com/docs/
- OpenTelemetry Documentation: https://opentelemetry.io/docs/
- Google SRE Books (Free Online): https://sre.google/books/
- Apache Kafka Documentation (KRaft): https://kafka.apache.org/documentation/
- Redis Documentation: https://redis.io/docs/latest/
- Python Documentation: https://docs.python.org/3/
- FastAPI Documentation: https://fastapi.tiangolo.com/
- MLflow Documentation: https://mlflow.org/docs/latest/index.html

---

## 6. Deprecated or Superseded Features (Flagged for Interviews)

| Legacy / Deprecated | Current Replacement / Status | Notes |
| :--- | :--- | :--- |
| Kubernetes PodSecurityPolicy (PSP) | Pod Security Standards (PSS) / PSA, Kyverno, OPA Gatekeeper | Removed in Kubernetes 1.25 |
| `tfsec` (standalone repo) | Trivy (`trivy config`) | Merged into Aqua Security Trivy |
| Apache Kafka ZooKeeper mode | Kafka KRaft mode | Default in modern Kafka; ZooKeeper removed in Kafka 4.0 |
| AKS Kubenet | Azure CNI Overlay / Azure CNI Powered by Cilium | Kubenet is deprecated for new clusters |
| AKS Pod Identity (aad-pod-identity) | Microsoft Entra Workload ID (OIDC federation) | Legacy AAD Pod Identity retired |
| Keycloak WildFly distribution (v14) | Quarkus-based Keycloak / RHBK 26 | Major config, CLI, and container model shift |
| `javax.*` (Java 8 / Tomcat 9) | `jakarta.*` (Java 17/21 / Tomcat 10+) | Breaking namespace migration in Jakarta EE 9+ |
| Ingress-only API routing | Gateway API (for new multi-team platforms) | Ingress remains widely supported, Gateway API is the evolving standard |
| `azure-openai-emit-token-metric` (APIM) | `llm-emit-token-metric` | Generalized multi-provider LLM token telemetry policy |

---

## 7. Official Visa / Work Authorization Portals (Global Market Reference)

- **USA (USCIS):** https://www.uscis.gov/working-in-the-united-states
- **UK (GOV.UK Skilled Worker):** https://www.gov.uk/skilled-worker-visa
- **Germany (Make it in Germany):** https://www.make-it-in-germany.com/en/visa-residence
- **Netherlands (IND):** https://ind.nl/en/residence-permits/work
- **Ireland (ISD Employment Permits):** https://www.irishimmigration.ie/
- **Canada (IRCC):** https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html
- **Australia (Home Affairs):** https://immi.homeaffairs.gov.au/visas/working-in-australia
- **Singapore (MOM):** https://www.mom.gov.sg/passes-and-permits
- **UAE (ICP):** https://icp.gov.ae/en/
- **Saudi Arabia (Qiwa / MHRSD):** https://www.hrsd.gov.sa/en
- **Qatar (MOI):** https://portal.moi.gov.qa/
