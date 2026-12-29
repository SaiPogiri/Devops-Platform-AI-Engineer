# Kubernetes Gateway API & Cilium eBPF (2026 Production Standard)

> **Level 4–6 · Prerequisites:** Kubernetes Networking, Services, Ingress, NetworkPolicy · **Estimated Time:** 36 minutes
>
> **Why This Matters in 2026:** The community **`ingress-nginx`** controller is retiring, making **Kubernetes Gateway API** the strategic replacement for L7 routing, canary splits, and TLS management. Meanwhile, **Cilium (eBPF)** has become the preferred AKS/EKS/GKE dataplane replacing legacy `iptables` kube-proxy.

## Learning Objectives
1. Explain **why Gateway API replaces legacy `Ingress`** using role-oriented CRDs (**`GatewayClass`, `Gateway`, `HTTPRoute`**).
2. Write a **weighted canary `HTTPRoute`** and explain header-based routing and TLS termination safely.
3. Explain **how eBPF and Cilium replace `iptables`** for scalable pod routing, L3/L4/L7 security, and **Hubble** observability.
4. Debug `HTTPRoute` attachment failures, TLS mismatch, and dropped flows using `kubectl` and `hubble observe`.

## 1. Gateway API Role-Oriented Architecture
Legacy `Ingress` forced platform engineers, security leads, and app developers to jam vendor-specific annotations (`nginx.ingress.kubernetes.io/...`) into one YAML object. **Gateway API splits responsibilities cleanly:**

```mermaid
flowchart LR
    Infra[Infra / Cloud Team] --> GC[GatewayClass<br/>cilium / envoy / appgw]
    Plat[Platform / SecOps Team] --> GW[Gateway<br/>Listeners, TLS Certs, Ports]
    App[App Team] --> HR[HTTPRoute<br/>Paths, Headers, Canary Weights]
    GC --> GW --> HR --> Svc[Kubernetes Services & Pods]
```

| Feature | Legacy `Ingress` | Kubernetes `Gateway API` |
| :--- | :--- | :--- |
| **Role Separation** | Single resource for everything | `GatewayClass` (infra) → `Gateway` (platform) → `HTTPRoute` (app) |
| **Canary / Traffic Splitting** | Vendor annotations (`canary-weight`) | Native `backendRefs[].weight` |
| **Header / Method / GRPC Matching** | Non-portable snippets | First-class typed YAML (`HTTPRoute`, `GRPCRoute`) |
| **Cross-Namespace Binding** | Fragile | Controlled explicitly via `allowedRoutes` & `ReferenceGrant` |

## 2. Weighted Canary `HTTPRoute` Example
```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: claims-api-route
  namespace: prod-claims
spec:
  parentRefs:
    - name: corp-internal-gateway
      namespace: gateway-system
      sectionName: https
  hostnames:
    - "claims.internal.example.com"
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /api/v1
      backendRefs:
        - name: claims-api-stable
          port: 8080
          weight: 90
        - name: claims-api-canary
          port: 8080
          weight: 10
```

## 3. Cilium & eBPF: Why Enterprises Replace `iptables`
- **Legacy `iptables` problem:** Every Kubernetes `Service` appends linear kernel firewall rules. With 5,000+ services across 100+ microservices, packet lookup latency and rule-sync CPU climb rapidly (`O(n)`).
- **eBPF solution:** Runs small, kernel-verified programs directly in the Linux kernel using hash maps (`O(1)` lookup!).
- **AKS Powered by Cilium:** Combines **Azure CNI Overlay** with the **Cilium eBPF dataplane** — delivering kube-proxy-less scaling, identity-aware **FQDN/L7 `CiliumNetworkPolicy`**, and real-time packet telemetry via **Hubble**.

```bash
# 1. Verify Gateway API CRDs & HTTPRoute attachment status
kubectl get gatewayclass,gateway -A
kubectl describe httproute claims-api-route -n prod-claims

# 2. Check Cilium agent & eBPF health inside kube-system
kubectl exec -n kube-system ds/cilium -- cilium-dbg status --brief

# 3. Inspect live dropped packets with Hubble (when enabled!)
hubble observe --namespace prod-claims --verdict DROPPED --last 50
hubble observe --pod prod-claims/claims-api-abc --protocol dns
```

## 4. Common Mistakes & Troubleshooting Matrix

| Symptom | Likely Root Cause | Resolution |
| :--- | :--- | :--- |
| `HTTPRoute` shows `Accepted: False` / `NotAllowedByListeners` | `Gateway` listener `allowedRoutes.namespaces` blocks app namespace | Label namespace and update `allowedRoutes` selector on the `Gateway`. |
| Canary `weight: 90 / 10` returns `404` on canary pods | `Service` selector points to wrong pod labels or missing `ReferenceGrant` for cross-namespace backend | Check `kubectl get endpoints` and verify `ResolvedRefs: True` on the `HTTPRoute`. |
| Pods silently time out calling external API with Cilium L7 FQDN policy | Policy lacks `toPorts` DNS inspection rule (`matchPattern: "*"` on UDP `53`) | Allow egress UDP/TCP `53` to `kube-dns` with DNS proxy rules before FQDN allow rules. |
| Copying `nginx.ingress.kubernetes.io/*` annotations to Gateway API | Annotations are ignored silently | Translate annotations into native `HTTPRoute` filters (`RequestHeaderModifier`, timeouts, `URLRewrite`) or controller policy CRDs. |

## 5. Practical Self-Check Exercises
1. **Migration Pitch:** Your manager asks why you cannot just stay on `ingress-nginx` forever. Give a crisp 45-second answer highlighting maintenance retirement, multi-team RBAC isolation, and portable canary routing.
2. **Debug `ResolvedRefs: False`:** An `HTTPRoute` in namespace `team-a` routes to a `Service` in namespace `shared-auth`, but status prints `RefNotPermitted`. Which exact Gateway API resource fixes that safely?
3. **iptables vs eBPF Math:** Explain why eBPF hash maps stay fast at 10,000 Kubernetes Services while legacy `iptables` degrades CPU and connection setup latency.
4. **Hubble Triage:** Which single `hubble observe` command immediately isolates blocked DNS or egress policy drops inside namespace `prod-claims`?

## 6. Official References
- Kubernetes Gateway API Documentation: https://gateway-api.sigs.k8s.io/
- Cilium Official Documentation: https://docs.cilium.io/
- AKS Azure CNI Powered by Cilium: https://learn.microsoft.com/en-us/azure/aks/azure-cni-powered-by-cilium
- Hubble Observability Documentation: https://docs.cilium.io/en/stable/observability/hubble/
