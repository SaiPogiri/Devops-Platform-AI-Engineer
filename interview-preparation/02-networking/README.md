# Computer & Cloud Networking (Beginner to Senior Production)

> **Level 1–4 · Prerequisites:** Level 0.2 & Level 1.2 · **Estimated Time:** 25 minutes

## Learning Objectives
1. Trace packet flow through **OSI / TCP-IP layers**, **CIDR subnetting**, **DNS**, and **TLS 1.3**.
2. Architect secure **Azure Networking** (Hub-Spoke VNet, NSGs, Private Endpoints, App Gateway + WAF v2, Traffic Manager vs Front Door).
3. Debug real **Kubernetes networking** issues (Pod IP exhaustion, CoreDNS failures, NetworkPolicy drops).

## 1. Beginner Analogy: Postal Mail vs. Packets
Every message sent across the internet is split into tiny numbered envelopes (**packets**). Each envelope holds a sender address, destination IP, port ("apartment number"), and checksum to verify nothing arrived corrupted.

## 2. CIDR Subnetting Cheat Sheet (Fast Mental Math)
| CIDR | Total IPs | Approx Usable in Azure* | Common Use |
| :--- | :--- | :--- | :--- |
| `/16` | 65,536 | 65,531 | Entire VNet (`10.40.0.0/16`) |
| `/22` | 1,024 | 1,019 | AKS System / User node subnet |
| `/24` | 256 | 251 | Private Endpoints, App Gateway, Databases |
| `/27` | 32 | 27 | Small management / Bastion / Firewall subnet |

*\*Azure reserves **5 IP addresses** per subnet (`.0`, `.1`, `.2`, `.3`, and broadcast), unlike AWS which also reserves 5.*

## 3. Azure Global & Regional Traffic Architecture
```mermaid
flowchart TB
    User[Global Users] --> Edge{Traffic Manager / Front Door}
    Edge -->|DNS Geo/Failover| TM[Traffic Manager<br/>L4 DNS Failover]
    Edge -->|Anycast HTTPS + WAF| AFD[Azure Front Door<br/>L7 Global CDN + WAF]
    TM --> AppGW[Application Gateway + WAF v2<br/>Regional L7 TLS Termination]
    AFD --> AppGW
    AppGW --> APIM[Azure APIM<br/>Internal VNet]
    APIM --> AKS[Private AKS<br/>Azure CNI Overlay + Cilium]
    AKS --> PE[Private Endpoints<br/>Key Vault / ACR / Redis / AI Foundry]
```
- **Traffic Manager vs. Front Door:** Traffic Manager operates at **DNS level** (slower TTL-based failover, supports non-HTTP protocols). Front Door operates at **L7 HTTP/HTTPS edge** (instant Anycast failover, caching, WAF).
- **NSG (Network Security Group):** Stateful L4 firewall filtering by IP/port/protocol on subnets or NICs.
- **Azure CNI Overlay + Cilium:** Current AKS standard (replaces deprecated Kubenet). Pods draw IPs from a cluster-private overlay CIDR, preventing VNet IP exhaustion at 100+ microservice scale.

## 4. Production Packet & DNS Troubleshooting
```bash
# 1. Inspect DNS propagation & TTL
dig +trace api.example.com

# 2. Verify TLS certificate chain & expiry date
echo | openssl s_client -servername api.example.com -connect api.example.com:443 2>/dev/null \
  | openssl x509 -noout -subject -dates

# 3. Capture packets on a Linux node/VM (safe limited capture)
sudo tcpdump -i eth0 port 443 -c 50 -nn

# 4. Kubernetes in-cluster DNS check
kubectl run netdebug --rm -it --image=nicolaka/netshoot -- nslookup kubernetes.default.svc.cluster.local
```

## 5. Security & Interview Questions
1. **Q:** Why use Private Endpoints instead of Service Endpoints?
   - **A:** Private Endpoints assign a **private IP from your VNet** to the PaaS service, disabling public internet access completely and supporting on-prem/VPN routing. Service Endpoints still target the service's public IP over the Microsoft backbone.
2. **Q:** If a Pod reaches an IP address directly but fails by hostname, where is the fault?
   - **A:** **DNS** — check `CoreDNS` pod health, `/etc/resolv.conf`, `ndots:5` latency, and whether a `NetworkPolicy` blocks UDP/TCP port `53`.

> **Next Recommended Lesson:** [`Azure Cloud Architecture (Module 03)`](../03-azure-cloud/README.md)

## Official References
- Azure Virtual Network Docs: https://learn.microsoft.com/en-us/azure/virtual-network/
- Azure Private Link: https://learn.microsoft.com/en-us/azure/private-link/
- Cilium Docs: https://docs.cilium.io/
