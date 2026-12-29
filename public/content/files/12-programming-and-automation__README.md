# Programming & Automation (Bash, PowerShell & Python)

> **Level 2 · Prerequisites:** Level 1 Linux & OS basics · **Estimated Time:** 35 minutes
>
> **Interview Focus:** Clean, defensive, idempotent operational scripts — error handling (`set -euo pipefail`, `try/catch`, timeouts), zero hardcoded credentials, and structured JSON/exit-code output ready for CI/CD gates.

## Learning Objectives
1. Choose the right automation language (**Bash vs. PowerShell vs. Python**) for the task and target platform.
2. Write **safe, defensive, idempotent** scripts using strict error modes, quoting, timeouts, and exit codes.
3. Parse structured **JSON** cleanly instead of brittle regex/column slicing against human-readable CLI tables.
4. Run and extend the companion read-only audit scripts in this folder for Kubernetes and Windows Server operations.

## 1. Choosing the Right Tool (Bash vs. PowerShell vs. Python)
| Scenario | Best Choice | Why |
| :--- | :--- | :--- |
| Short Linux glue (`kubectl`, `curl`, `jq`, CI step) | **Bash** | Pre-installed on Linux runners and containers; fast CLI piping. |
| Windows Server, IIS, Active Directory, Entra/Az admin | **PowerShell (`pwsh`)** | Native object pipeline (`Get-Service`, `Where-Object`), structured objects without text scraping. |
| API integrations, retries, complex data transforms, unit tests | **Python 3** | Rich stdlib + ecosystems (`pytest`, `httpx`, `kubernetes`), readable error handling, cross-platform. |
| Declarative infrastructure state (VMs, AKS, VNets) | **Terraform / Ansible** | Imperative scripts are fragile for long-lived infrastructure drift management. |

## 2. Companion Executable Scripts
- [`aks-health-check.sh`](./aks-health-check.sh) — Safe read-only Bash script checking AKS node readiness, CrashLoopBackOff/Pending pods, recent Warning events, and PVC status.
- [`windows-service-audit.ps1`](./windows-service-audit.ps1) — PowerShell audit script checking automatic services, disk free %, and failing scheduled tasks with JSON export.
- [`pod_restart_report.py`](./pod_restart_report.py) — Python 3 script parsing `kubectl get pods -o json` output from stdin or subprocess to flag top restarting workloads and exit non-zero in CI/monitoring checks.

## 3. Running Locally (Safe / Read-Only)

```bash
# Bash AKS check (read-only)
bash interview-preparation/12-programming-and-automation/aks-health-check.sh ai-platform

# Python restart audit (works offline with a saved JSON file too!)
kubectl get pods -A -o json | python3 interview-preparation/12-programming-and-automation/pod_restart_report.py --threshold 3

# PowerShell audit on Windows Server
pwsh interview-preparation/12-programming-and-automation/windows-service-audit.ps1 -MinFreePct 15
```

## 4. Production Safety Templates (Copy-Paste Patterns)

### Bash Defensive Header + Cleanup Trap
```bash
#!/usr/bin/env bash
set -euo pipefail
IFS=$'\n\t'

# Always validate inputs and clean up temp files even on failure
NAMESPACE="${1:?Usage: $0 <namespace>}"
TMPFILE="$(mktemp)"
trap 'rm -f "$TMPFILE"' EXIT

# Prefer JSON output + jq over parsing human-aligned table columns
kubectl get pods -n "$NAMESPACE" -o json > "$TMPFILE"
jq -r '.items[] | select(.status.phase != "Running") | "\(.metadata.name)\t\(.status.phase)"' "$TMPFILE"
```

### Python HTTP Retry + Timeout Pattern
```python
import json
import sys
import urllib.request
import urllib.error

def fetch_json(url: str, timeout_s: int = 10) -> dict:
    req = urllib.request.Request(url, headers={"Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout_s) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        print(f"HTTP {exc.code} fetching {url}", file=sys.stderr)
        sys.exit(2)
    except urllib.error.URLError as exc:
        print(f"Network error fetching {url}: {exc.reason}", file=sys.stderr)
        sys.exit(3)
```

### PowerShell Strict Mode & Structured Error Handling
```powershell
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

try {
    $services = Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' }
    $services | Select-Object Name, Status, StartType | ConvertTo-Json -Depth 3
}
catch {
    Write-Error "Service audit failed: $($_.Exception.Message)"
    exit 1
}
```

## 5. High-Signal Scripting Interview Patterns
1. **Bash safety header:** Always explain `set -euo pipefail` (exit on error, fail on unset variables, propagate pipeline failures — otherwise `cmd_that_fails | tee log` masks exit code `0`!).
2. **Idempotency:** Running the script twice in a row should produce the same safe end state with no duplicate records, appended duplicate cron entries, or broken configs.
3. **Structured output:** Prefer JSON (`jq`, `ConvertTo-Json`, `json.dumps`) over fragile regex parsing of human tables (`awk` on shifting columns).
4. **Zero hardcoded secrets:** Read credentials from environment variables, Azure Key Vault, or OIDC workload identity — and never echo secrets into CI logs.
5. **Dry-run mode (`--dry-run` / `-WhatIf`):** Destructive operational scripts should default to reporting what *would* change before mutating production resources.

## 6. Common Mistakes & Troubleshooting

| Mistake | Why It Breaks in Production | Safe Fix |
| :--- | :--- | :--- |
| Unquoted Bash variable `$FILE` | Word splitting breaks paths containing spaces and allows glob expansion | Always double-quote: `"$FILE"` and use arrays for argument lists. |
| Missing `pipefail` in CI scripts | `pytest \| tee report.log` reports success even when tests fail | Add `set -euo pipefail` at the top of every Bash script. |
| Infinite hang on network calls | `curl` or `requests.get` without `--max-time`/`timeout` stalls CI runners | Always pass explicit connect + read timeouts (`curl --fail --show-error --max-time 15`). |
| PowerShell ignoring non-terminating errors | `Get-Item /missing` logs red text and keeps executing into `catch`-less lines | Set `$ErrorActionPreference = 'Stop'` and use `try/catch` blocks. |
| Parsing `kubectl get pods` with `awk '{print $4}'` | Extra columns or version changes shift field positions silently | Always query `-o json` with `jq`, `-o jsonpath`, or Python `json.loads`. |
| Running scripts without idempotency check | Re-running after a partial outage creates duplicate entries or fails | Check target state first ("create if missing", `mkdir -p`, upsert APIs). |

## 7. Practical Self-Check Exercises
1. **Offline Python Audit:** Save a sample pod JSON file with one container having `restartCount: 5` and run `pod_restart_report.py --threshold 3` against it via stdin. Verify the script exits non-zero and prints the offending pod name.
2. **Bash Bug Hunt:** Given `rm -rf $BUILD_DIR/*`, explain what happens if `BUILD_DIR` is unset and write the exact two-line safeguard using parameter expansion (`${BUILD_DIR:?}`) and `set -u`.
3. **PowerShell JSON Export:** Extend `windows-service-audit.ps1` (mentally or in a scratch copy) to accept a `-JsonOut` file path and verify what exit code it should return when a critical service is stopped so Azure DevOps/GitHub Actions can fail a health gate.
4. **Idempotency Design:** Describe how you would write a Bash or Python script that adds a line to a config file safely even when invoked 10 times during retries.

## 8. Official References
- GNU Bash Reference Manual: https://www.gnu.org/software/bash/manual/bash.html
- ShellCheck (Static Analyzer for Bash): https://www.shellcheck.net/
- Python 3 Official Documentation: https://docs.python.org/3/
- Microsoft PowerShell Documentation: https://learn.microsoft.com/en-us/powershell/
- `jq` JSON Processor Manual: https://jqlang.github.io/jq/manual/
