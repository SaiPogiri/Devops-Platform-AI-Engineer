# Programming & Automation (Bash, PowerShell & Python)

> **Interview Focus:** Clean, defensive, idempotent operational scripts — error handling (`set -euo pipefail`, `try/catch`, timeouts), zero hardcoded credentials, and structured JSON/exit-code output ready for CI/CD gates.

## Companion Executable Scripts
- [`aks-health-check.sh`](./aks-health-check.sh) — Safe read-only Bash script checking AKS node readiness, CrashLoopBackOff/Pending pods, recent Warning events, and PVC status.
- [`windows-service-audit.ps1`](./windows-service-audit.ps1) — PowerShell audit script checking automatic services, disk free %, and failing scheduled tasks with JSON export.
- [`pod_restart_report.py`](./pod_restart_report.py) — Python 3 script parsing `kubectl get pods -o json` output from stdin or subprocess to flag top restarting workloads and exit non-zero in CI/monitoring checks.

## Running Locally (Safe / Read-Only)

```bash
# Bash AKS check (read-only)
bash interview-preparation/12-programming-and-automation/aks-health-check.sh ai-platform

# Python restart audit (works offline with a saved JSON file too!)
kubectl get pods -A -o json | python3 interview-preparation/12-programming-and-automation/pod_restart_report.py --threshold 3

# PowerShell audit on Windows Server
pwsh interview-preparation/12-programming-and-automation/windows-service-audit.ps1 -MinFreePct 15
```

## High-Signal Scripting Interview Patterns
1. **Bash safety header:** Always explain `set -euo pipefail` (exit on error, fail on unset variables, propagate pipeline failures).
2. **Idempotency:** Running the script twice in a row should produce the same safe end state with no duplicate records or broken configs.
3. **Structured output:** Prefer JSON (`jq`, `ConvertTo-Json`, `json.dumps`) over fragile regex parsing of human tables (`awk` on shifting columns).
