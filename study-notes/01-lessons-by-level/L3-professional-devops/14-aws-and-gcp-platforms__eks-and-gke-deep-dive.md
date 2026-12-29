# AWS EKS & Google Cloud GKE Deep Dive (For Azure Engineers)

> **Level 3–5 · Prerequisites:** AKS & Kubernetes (`04-kubernetes-and-containers/`), Multi-Cloud Overview (`14-aws-and-gcp-platforms/README.md`) · **Estimated Time:** 34 minutes
>
> **Why This Matters:** Global Senior DevOps & Platform interviews routinely test **AKS vs. EKS vs. GKE** internals — especially **networking IP math, pod-level OIDC identity, upgrades, and cost models** — even when the role is Azure-heavy.

## Learning Objectives
1. Explain **AWS EKS VPC CNI IP exhaustion**, **Prefix Delegation**, and **EKS Pod Identity vs. IRSA**.
2. Explain **GKE Autopilot vs. Standard**, **VPC-native Alias IPs**, and **GKE Workload Identity Federation**.
3. Translate common AKS operational workflows (`az aks`, Key Vault CSI, ACR, Entra Workload Identity) directly into **EKS** and **GKE** equivalents.
4. Avoid cross-cloud Terraform, IAM, and networking traps during migrations or interviews.

## 1. Deep Side-by-Side Architecture Comparison

| Capability | Azure AKS | AWS EKS | Google Cloud GKE |
| :--- | :--- | :--- | :--- |
| **Control Plane Cost** | Free tier available; Uptime SLA paid | Per-cluster hourly fee (Standard vs Extended Support!) | Free tier (1 zonal/autopilot credit) + Standard fee |
| **Default Pod Networking** | Azure CNI Overlay (+ Cilium) — separate pod CIDR | **Amazon VPC CNI** — real VPC ENI IPs! | **VPC-native Alias IPs** inside regional subnet secondary ranges |
| **IP Exhaustion Risk** | Low on Overlay; high on legacy flat CNI | **Very high** on small subnets without **Prefix Delegation** (`/28` blocks) | Low when secondary Pod/Service ranges are sized cleanly (`/14`–`/16`) |
| **Pod Identity (OIDC)** | Entra Workload Identity | **EKS Pod Identity** (newer, simpler) or **IRSA** (OIDC IAM trust) | **GKE Workload Identity Federation** |
| **Managed Serverless Nodes** | AKS Automatic / Virtual Nodes | EKS Auto Mode / Fargate | **GKE Autopilot** (industry benchmark!) |
| **Node / Add-On Secrets** | Key Vault + Secrets Store CSI | Secrets Manager / SSM + External Secrets or CSI | Secret Manager + External Secrets / CSI |

## 2. AWS EKS Must-Know Mechanics (Most Asked in Global Interviews)
- **Why EKS runs out of IPs on small subnets:** Each EC2 node attaches secondary ENIs and pre-allocates real private IPv4 addresses from the VPC subnet (`maxPods` tied to instance type!). Fix: enable **`ENABLE_PREFIX_DELEGATION=true`** (assigns `/28` = 16-IP prefixes instead of single IPs) or use a **secondary VPC CIDR (`100.64.0.0/16`)**.
- **EKS Pod Identity vs. IRSA:**
  - **IRSA (older, still common):** Requires an OIDC provider per cluster + ServiceAccount annotation `eks.amazonaws.com/role-arn`. Trust policy must update per cluster ARN!
  - **EKS Pod Identity (modern):** Uses an in-cluster agent (`eks-pod-identity-agent`) + simple API association mapping `(cluster, namespace, sa) → IAM Role`. One IAM trust policy (`pods.eks.amazonaws.com`) works cleanly across multiple clusters!
- **AWS `aws-auth` ConfigMap → Access Entries:** Legacy `aws-auth` YAML caused notorious cluster lockouts. Modern EKS uses **Access Entries API** directly in IAM/EKS!

```bash
# Quick AWS EKS identity & CNI inspection commands
aws eks describe-cluster --name prod-eks --query "cluster.{Status:status,Version:version,Endpoint:endpoint}"
kubectl describe daemonset aws-node -n kube-system | grep -E "ENABLE_PREFIX_DELEGATION|WARM_PREFIX_TARGET"
aws eks list-access-entries --cluster-name prod-eks
```

## 3. Google Cloud GKE Must-Know Mechanics
- **Global VPC, Regional Subnets:** One GCP VPC spans continents automatically without peering — subnets hold a primary range (nodes) plus **secondary ranges** (pods & services).
- **GKE Standard vs. Autopilot:** In **Autopilot**, Google manages node sizing, security hardening, OS patching, and **charges per requested pod vCPU/RAM/ephemeral storage** (so bloated `requests` hurt your bill immediately!).
- **Workload Identity Federation for GKE:** Maps a K8s ServiceAccount directly to a Google IAM principal (`principal://iam.googleapis.com/projects/<NUM>/locations/global/workloadIdentityPools/<POOL>/subject/ns/<NS>/sa/<SA>`) — eliminating JSON service account keys!

```bash
# Quick GKE cluster & Workload Identity inspection commands
gcloud container clusters describe prod-gke --region us-central1 \
  --format="value(currentMasterVersion,autopilot.enabled,ipAllocationPolicy.clusterIpv4CidrBlock)"
kubectl get sa <SA_NAME> -n <NS> -o jsonpath='{.metadata.annotations}'
```

## 4. Common Multi-Cloud Mistakes & Troubleshooting Matrix

| Mistake | Real-World Breakage | Fix |
| :--- | :--- | :--- |
| Sizing EKS subnets as `/26` assuming Overlay networking | Pods fail `FailedCreatePodSandBox` — out of VPC IPs | Allocate `/20`–`/22` subnets or enable **Prefix Delegation** + secondary CIDR. |
| Editing `aws-auth` ConfigMap carelessly on EKS | Locks admins out of their own cluster! | Migrate to **EKS Access Entries API** managed in Terraform. |
| Over-requesting CPU/RAM on **GKE Autopilot** | You pay directly for **requested** pod resources even at 5% utilization | Right-size requests from real Prometheus metrics before migrating to Autopilot. |
| Exporting long-lived GCP JSON keys into K8s Secrets | Permanent credential leak risk | Use **GKE Workload Identity Federation** (zero static keys!). |

## 5. Practical Self-Check Exercises
1. **EKS IP Triage:** An EKS cluster in a `/25` subnet adds 2 `m6i.large` nodes and new pods stay stuck with `failed to assign an IP address to container`. Explain why and name **two** production fixes.
2. **IRSA vs. Pod Identity:** Why is **EKS Pod Identity** cleaner than legacy **IRSA** when managing 10 clusters sharing the same microservices?
3. **AKS → GKE Translation:** Map **Entra Workload Identity**, **Azure CNI Overlay**, and **AKS Private Cluster** directly to their GKE equivalents.
4. **Autopilot FinOps Check:** Explain why inflated `requests.memory: 8Gi` on a Python API that uses `400Mi` costs dramatically more on **GKE Autopilot** than on self-sized idle headroom.

## 6. Official References
- Amazon EKS User Guide: https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html
- EKS Pod Identity Documentation: https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html
- VPC CNI Prefix Delegation: https://docs.aws.amazon.com/eks/latest/userguide/cni-increase-ip-addresses.html
- GKE Autopilot Overview: https://cloud.google.com/kubernetes-engine/docs/concepts/autopilot-overview
- GKE Workload Identity Federation: https://cloud.google.com/kubernetes-engine/docs/how-to/workload-identity
