# Computer & Cloud Networking (Beginner to Senior Production)

> **Level 1–4 · Prerequisites:** Level 0.2 & Level 1.2 · **Estimated Time:** 36 minutes

## Learning Objectives
1. Trace packet flow through **OSI / TCP-IP layers**, **CIDR subnetting**, **DNS**, and **TLS 1.3**.
2. Architect secure **Azure Networking** (Hub-Spoke VNet, NSGs, Private Endpoints, App Gateway + WAF v2, Traffic Manager vs Front Door).
3. Debug real **Kubernetes networking** issues (Pod IP exhaustion, CoreDNS `ndots:5` latency, TLS expiry, asymmetric routing, and NetworkPolicy drops).

## 1. Beginner Analogy: Postal Mail vs. Packets
Every message sent across the internet is split into tiny numbered envelopes (**packets**). Each envelope holds a sender address, destination IP, port ("apartment number"), and checksum to verify nothing arrived corrupted.

| Layer (TCP/IP / OSI) | Plain English Role | Core Protocols / Tools | Classic Failure Symptom |
| :--- | :--- | :--- | :--- |
| **Application (L7)** | Speaks app meaning (routes, headers, JWTs) | HTTP/HTTPS, gRPC, DNS, Ingress/Gateway API | `401/403`, `404`, `502/504`, bad TLS SNI |
| **Transport (L4)** | Reliable stream vs fast datagrams + ports | TCP (`SYN/SYN-ACK/ACK`), UDP (`53` DNS) | `Connection refused`, `Connection timed out` |
| **Network (L3)** | Moves packets across subnets & routers | IPv4/IPv6, CIDR, BGP, UDR, NAT | Asymmetric routing, blackholed route, IP exhaustion |
| **Link / Physical (L1–L2)** | Local frame delivery inside host/switch | Ethernet, VLAN, ARP, MTU (`1500` vs overlay) | Packet fragmentation, silent drop on large payloads |

## 2. CIDR Subnetting Cheat Sheet (Fast Mental Math)
| CIDR | Total IPs | Approx Usable in Azure* | Common Use |
| :--- | :--- | :--- | :--- |
| `/16` | 65,536 | 65,531 | Entire VNet (`10.40.0.0/16`) |
| `/22` | 1,024 | 1,019 | AKS System / User node subnet |
| `/24` | 256 | 251 | Private Endpoints, App Gateway, Databases |
| `/27` | 32 | 27 | Small management / Bastion / Firewall subnet |

*\*Azure reserves **5 IP addresses** per subnet (`.0`, `.1`, `.2`, `.3`, and broadcast), unlike AWS which also reserves 5.*

**AKS Subnet Sizing Trap (Always Show This Math in Interviews!):**
- In flat **Azure CNI**, 10 nodes × `maxPods: 50` = **500 IPs** — plus **surge nodes during upgrades**, easily hitting **600+ IPs**! A `/24` (`251` usable IPs) runs out rapidly.
- With **Azure CNI Overlay + Cilium**, nodes consume VNet IPs while pods pull from a separate cluster-private CIDR (e.g., `10.244.0.0/16`), eliminating subnet exhaustion across 100+ microservices.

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
- **Private DNS Zones (The #1 Private Endpoint Gotcha):** Creating a Private Endpoint without linking its `privatelink.*` DNS zone to the Hub/Spoke VNet leaves AKS resolving the **public IP** — which then gets blocked by `public_network_access_enabled = false`!

## 4. Production Packet, TLS & DNS Troubleshooting
```bash
# 1. Inspect DNS propagation & TTL
dig +trace api.example.com
nslookup my-kv.vault.azure.net   # Should return 10.x.x.x private IP, NOT a public IP!

# 2. Verify TLS certificate chain & expiry date
echo | openssl s_client -servername api.example.com -connect api.example.com:443 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates

# 3. Capture packets on a Linux node/VM (safe limited capture)
sudo tcpdump -i eth0 port 443 -c 50 -nn

# 4. Kubernetes in-cluster DNS & HTTP timing check
kubectl run netdebug --rm -it --image=nicolaka/netshoot -- \
  curl -w "dns:%{time_namelookup} tcp:%{time_connect} tls:%{time_appconnect} total:%{time_total}\n" \
  -o /dev/null -s https://kubernetes.default.svc.cluster.local/healthz

# 5. Inspect CoreDNS pods & restart only if unhealthy
kubectl get pods -n kube-system -l k8s-app=kube-dns -o wide
```

## 5. Common Mistakes & Troubleshooting Matrix

| Symptom | Likely Root Cause | Resolution |
| :--- | :--- | :--- |
| `Connection refused` (fast fail) | Nothing listening on port/IP, or wrong `targetPort` | Check `ss -tulnp` / Service `targetPort` vs container port. |
| `Connection timed out` (hangs 30–60s) | Firewall / NSG / UDR / `NetworkPolicy` silently dropping packets | Check NSG flow logs, Azure Route Table (`0.0.0.0/0`), and `NetworkPolicy` egress/ingress rules. |
| Pod resolves external hostname slowly (+2–5s) | Kubernetes `ndots:5` tries 4 search domains before querying external FQDN | Add trailing dot (`api.external.com.`) or lower `ndots` carefully; verify CoreDNS CPU isn't throttled. |
| Private Endpoint reachable from VM but fails from AKS | Private DNS Zone linked to wrong VNet or custom DNS missing forwarder | Link `privatelink.*` zone to Hub + Spoke VNet and confirm AKS resolves private `10.x` IP. |
| `502 Bad Gateway` at App Gateway | Backend health probe fails path/status code or TLS SNI mismatch | Inspect App Gateway Backend Health + HTTP settings `Host` header override. |

## 6. Security & Interview Questions
1. **Q:** Why use Private Endpoints instead of Service Endpoints?
   - **A:** Private Endpoints assign a **private IP from your VNet** to the PaaS service, disabling public internet access completely and supporting on-prem/VPN routing. Service Endpoints still target the service's public IP over the Microsoft backbone.
2. **Q:** If a Pod reaches an IP address directly but fails by hostname, where is the fault?
   - **A:** **DNS** — check `CoreDNS` pod health, `/etc/resolv.conf`, `ndots:5` latency, and whether a `NetworkPolicy` blocks UDP/TCP port `53`.

## 7. Practical Self-Check Exercises
1. **Subnet Math Drill:** Calculate usable Azure IPs in a `/23` subnet and decide whether it fits 8 AKS nodes running `maxPods: 60` under flat Azure CNI including 2 upgrade surge nodes.
2. **Packet Timing Triage:** `curl -w` prints `dns:5.012 tcp:0.008 tls:0.025 total:5.100`. Is the network congested, or is DNS the culprit? Explain the exact next two Kubernetes checks.
3. **DNS vs Anycast Failover:** Explain in 3 sentences why **Azure Front Door** switches regions faster than **Traffic Manager** during an East US outage, and when you *still* pick Traffic Manager (non-HTTP TCP/UDP).
4. **Private Link Debug:** Trace why `nslookup corp-kv.vault.azure.net` inside an AKS pod returning `20.x.x.x` proves a missing Private DNS link or forwarder.

> **Next Recommended Lesson:** [`Azure Cloud Architecture (Module 03)`](../03-azure-cloud/README.md) · [`Gateway API & Cilium/eBPF`](../04-kubernetes-and-containers/gateway-api-and-cilium-ebpf.md)

## 8. Official References
- Azure Virtual Network Docs: https://learn.microsoft.com/en-us/azure/virtual-network/
- Azure Private Link & DNS Integration: https://learn.microsoft.com/en-us/azure/private-link/
- Azure CNI Overlay for AKS: https://learn.microsoft.com/en-us/azure/aks/azure-cni-overlay
- Cilium Docs: https://docs.cilium.io/
- Kubernetes DNS & `ndots` Debugging: https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/
