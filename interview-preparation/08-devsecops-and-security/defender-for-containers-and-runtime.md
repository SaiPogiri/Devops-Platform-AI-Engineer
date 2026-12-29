# Microsoft Defender for Containers & AKS Runtime Security

## 1. Architecture Components
Microsoft Defender for Containers protects the entire container lifecycle across AKS, ACR, and multi-cloud clusters (EKS/GKE via Azure Arc):

```mermaid
flowchart TB
  ACR[Azure Container Registry] --> Scan[Agentless Vulnerability Scan<br/>OS + Language Packages]
  CP[AKS Control Plane / API Server] --> Posture[Agentless Posture Management<br/>& Control-Plane Audit]
  Nodes[AKS Worker Nodes] --> Sensor[Defender Sensor DaemonSet<br/>Process, File, Network Telemetry]
  Sensor --> Alerts[MITRE ATT&CK Alerts<br/>& Defender XDR / Log Analytics]
```

## 2. Key Runtime Threat Detections on AKS
- **Binary Drift Detection:** Flags when a running container executes binaries not present in the original immutable image (classic post-exploitation drop!).
- **Crypto Mining Activity:** Detects mining signatures, stratum connections, and anomalous CPU patterns.
- **Web Shell Activity:** Identifies web-shell spawning behavior inside internet-facing web/API pods.
- **Network Reconnaissance:** Flags port scanning / lateral movement utilities inside pods.
- **Runtime Antimalware (Optional):** Enhanced `anti-malware-collector` layer alerting or blocking malicious executables.
- **Security Gating (Admission Control):** Blocks high-risk/vulnerable images before scheduling.

## 3. Enabling via Azure CLI (Guardrail: incurs Defender plan cost)
```bash
# Check plan pricing/status on subscription BEFORE enabling in production!
az security pricing show --name Containers

# Enable Defender for Containers plan on target subscription
az security pricing create --name Containers --tier standard
```

## 4. Runtime Triage KQL Queries (Log Analytics)
```kusto
// Investigate suspicious child processes executed inside containers
CloudProcessEvents
| where TimeGenerated > ago(24h)
| where ProcessCommandLine has_any ("curl", "wget", "nc ", "nmap", "chmod +x", "/tmp/")
| project TimeGenerated, Computer, ProcessName, ProcessCommandLine, InitiatingProcessName
| order by TimeGenerated desc
| take 50
```

```kusto
// Audit privileged pod creations or exec sessions hitting AKS API server
CloudAuditEvents
| where TimeGenerated > ago(24h)
| where Verb in ("create", "exec")
| take 50
```

## 5. Admission Control vs Runtime Detection (Interview Distinction)
| Layer | Tool Example | What It Prevents / Detects |
| :--- | :--- | :--- |
| **Shift-left (Build)** | Trivy, SonarQube, Fortify, Black Duck, Checkov | Stops known CVEs, secrets & misconfigs before pushing |
| **Gate (Admission)** | Kyverno / OPA Gatekeeper / Defender Security Gating | Blocks unsigned or privileged pods from starting |
| **Runtime (Detect & Respond)** | Defender for Containers Sensor | Catches zero-days, binary drift, `kubectl exec` abuse & active compromise |

## 6. Official References
- Microsoft Defender for Containers Overview: https://learn.microsoft.com/en-us/azure/defender-for-cloud/defender-for-containers-introduction
- Container Security Architecture: https://learn.microsoft.com/en-us/azure/defender-for-cloud/containers-architecture
- Runtime Alerts Reference: https://learn.microsoft.com/en-us/azure/defender-for-cloud/alerts-reference
