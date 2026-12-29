# Production Troubleshooting University — Linux, Windows & Networking Failures

> **Level 2–4 (Intermediate to Advanced) · Module 22.1** · Covers real-world OS and network outages using the **11-part Production Failure Framework**.
> **Honesty Rule:** Commands use `<PLACEHOLDER>` values; validate non-read-only commands in a safe lab first.

---

## Failure 1: Linux High Load, Inode Exhaustion & Kernel OOM-Killer

### 1. Symptoms & Business Impact
- SSH sessions hang or take 10+ seconds to echo characters.
- Application writes fail with `No space left on device` despite `df -h` showing 60% free space.
- Background workers or Java/Python services vanish abruptly without stack traces.
- **Business Impact:** Failed claims/order submissions, degraded API latency, silent batch job loss.

### 2. Possible Root Causes
- Millions of small unrotated temp/session files exhausting filesystem **inodes** (`df -i`).
- Runaway process or mis-sized heap pushing RAM + swap to 100%, triggering kernel `oom-killer`.
- Uninterruptible sleep (`D` state) processes stalled on slow NFS/disk I/O spiking load average.
- Deleted open log files still held by a running daemon (ghost disk consumption).

### 3. How to Identify the Problem
- Compare `df -h` vs. `df -i` for storage errors.
- Check `uptime` load average alongside `%wa` (I/O wait) in `vmstat` or `top`.
- Check kernel ring buffer for `Out of memory: Killed process`.

### 4. Commands & Tools to Investigate
```bash
# CPU, Load, I/O wait (USE Method)
uptime
vmstat 1 5
iostat -xz 1 3
ps -eo pid,ppid,stat,pcpu,pmem,comm --sort=-pcpu | head -n 15

# Memory & OOM-Killer forensics
free -h
sudo dmesg -T | grep -iE 'oom|killed process|out of memory' | tail -n 20
sudo journalctl -k --since "2 hours ago" | grep -i 'killed process'

# Disk, Inodes & deleted-but-open files
df -hT
df -ih
sudo lsof +L1 | head -n 20
sudo du -xhd1 /var 2>/dev/null | sort -hr | head -n 10
```

### 5. How to Interpret Output
- `vmstat` column `wa > 20%` → storage bottleneck, **not** CPU saturation.
- `df -ih` showing `IUse% = 100%` → inode exhaustion even when bytes remain free.
- `dmesg` showing `oom-score-adj` and `anon-rss` → exact PID and resident memory killed by kernel.
- `lsof +L1` showing `(deleted)` with multi-GB size → restarting/reloading that daemon immediately frees space.

### 6. Step-by-Step Diagnosis
1. Capture snapshot metrics first (`uptime`, `free -h`, `df -ih`) before restarting anything.
2. Separate CPU-bound (`%us/%sy`) vs. I/O-bound (`%wa`, `D` state) vs. memory exhaustion.
3. For storage, locate the directory with the highest file count (`find /var -xdev -printf '%h\n' | sort | uniq -c | sort -rn | head`).
4. For OOM, match `Killed process` PID/timestamp to app deployment or traffic spikes.

### 7. Immediate Mitigation
- Rotate/compress or archive runaway temp files (confirm with service owner before `rm`).
- Gracefully reload the daemon holding deleted open logs (`systemctl reload <svc>` or truncate carefully only after checking app handle behavior: `: > /var/log/<file>.log`).
- Fail over stateless traffic to healthy nodes before rebooting an unhealthy VM.

### 8. Permanent Resolution
- Configure `logrotate` with `size`, `rotate`, `compress`, and `postrotate` reload signals.
- Enforce systemd memory caps (`MemoryHigh=`, `MemoryMax=`) and fix application memory leaks.
- Move ephemeral scratch data off `/` onto dedicated mounted volumes.

### 9. Preventive Controls & Alerts
- Alert on **disk bytes > 80%**, **inodes > 75%**, **OOM kill count > 0**, and **sustained I/O wait > 15%**.
- Use systemd timers / cron housekeeping with dry-run logs.

### 10. Realistic Production Incident Scenario
A batch claims uploader runs nightly inside `/tmp/claims-stage`. One week after a retry-bug release, failed 2 KB XML fragments accumulate to 4.2 million files. Disk space reads 41% used, yet **every** database log write fails and API logins stop. On-call inspects `df -ih`, sees `IUse% = 100%`, archives failed fragments to Blob Storage, restarts the API, and ships a retry cleanup + `node_filesystem_files_free` alert.

### 11. RCA & Interview Questions
- **RCA focus:** Missing inode alert, unbounded retry temp storage, and shared root filesystem.
- **Q1 (Beginner):** What is the difference between `df -h` and `df -i`?
- **Q2 (Intermediate):** Why does deleting a 50 GB open log file not free disk space immediately?
- **Q3 (Senior):** How does Linux `oom_score` choose which process to kill, and why is `MemoryHigh` safer than only `MemoryMax`?

---

## Failure 2: Windows Server Service Crash, IIS 503 & Certificate Store Failure

### 1. Symptoms & Business Impact
- Windows scheduled workers stop silently or IIS returns `HTTP 503 Service Unavailable`.
- Internal TLS clients fail with `SEC_E_UNTRUSTED_ROOT` or expired certificate handshakes.
- **Business Impact:** Delayed payroll/healthcare batch feeds, broken SOAP/legacy .NET APIs.

### 2. Possible Root Causes
- Service account password expired or lacked `Log on as a service` right.
- IIS AppPool stopped due to rapid-fail protection (5 crashes in 5 minutes).
- Expired or missing intermediate certificate in `Cert:\LocalMachine\My` or `CA`.
- Disk full on `C:\` or pending Windows Update reboot locking files.

### 3. How to Identify the Problem
Check Windows Service state, IIS AppPool state, and Event Viewer `System`/`Application` logs.

### 4. Commands & Tools to Investigate
```powershell
# Services & IIS AppPool health
Get-Service | Where-Object { $_.Status -ne 'Running' -and $_.StartType -eq 'Automatic' }
Get-EventLog -LogName Application -EntryType Error -Newest 20
Get-WinEvent -FilterHashtable @{LogName='System'; Level=2; StartTime=(Get-Date).AddHours(-2)} | Select-Object TimeCreated, Id, Message -First 15

# Certificate expiration check (next 30 days)
Get-ChildItem Cert:\LocalMachine\My | Where-Object { $_.NotAfter -lt (Get-Date).AddDays(30) } |
  Select-Object Subject, Thumbprint, NotAfter

# TCP connectivity test
Test-NetConnection -ComputerName <DB_OR_REDIS_FQDN> -Port 1433
```

### 5. How to Interpret Output
- Event ID `7000`/`7038` → logon failure / expired service account password.
- Event ID `5002` (WAS) → IIS AppPool disabled by Rapid-Fail Protection.
- `NotAfter` in the past → expired TLS cert binding on IIS/HTTP.sys.

### 6. Step-by-Step Diagnosis
1. Query stopped automatic services and recent Level 2 (Error) events.
2. Inspect `.NET Runtime` exceptions preceding AppPool termination.
3. Verify certificate chain (`certutil -verify`) and port bindings (`netsh http show sslcert`).
4. Validate outbound connectivity to SQL/AD/Key Vault via `Test-NetConnection`.

### 7. Immediate Mitigation
- Renew/rebind the valid certificate or update the service account via Vault/gMSA; restart AppPool only after capturing logs.

### 8. Permanent Resolution
- Migrate static service passwords to **Group Managed Service Accounts (gMSA)** or containerize workloads on AKS/Linux where feasible.
- Automate TLS certificate renewal (ACME / Azure Key Vault auto-rotation).

### 9. Preventive Controls & Alerts
- Alert on **Automatic service stopped > 2 min**, **certificate expiry < 30 days**, and **Windows Event ID 7038/5002**.

### 10. Realistic Production Incident Scenario
An annual AD password rotation expires a legacy Windows claims-parser service account at 02:00 UTC. Monitoring only checked VM ping (green!), so the backlog silently grew for 6 hours until the morning SLA alert fired. Fix: gMSA migration + Windows Exporter service alert.

### 11. RCA & Interview Questions
- **Q1:** Why is checking only VM CPU/ping insufficient for Windows Server reliability?
- **Q2:** How do you containerize legacy Windows scheduled jobs safely?

---

## Failure 3: Networking — DNS Failure, TLS Expiry, MTU Blackhole & SNAT Exhaustion

### 1. Symptoms & Business Impact
- Microservices report `EAI_AGAIN`, `NXDOMAIN`, `SERVFAIL`, `x509: certificate has expired`, or intermittent connection timeouts under load.
- Small health checks succeed, yet large JSON/TLS payloads hang indefinitely (classic MTU blackhole).
- **Business Impact:** Total ingress outage or cascading retry storms across APIs.

### 2. Possible Root Causes
- DNS TTL drift, wrong Private DNS Zone link, or CoreDNS/upstream resolver exhaustion.
- Expired TLS leaf/intermediate certificate or mismatched SAN/SNI.
- Over-allocated outbound connections exhausting Azure **SNAT ports** (error: intermittent `ETIMEDOUT` to external APIs).
- Path MTU mismatch (VPN/tunnel encapsulation dropping fragmented packets when DF bit is set).

### 3. How to Identify the Problem
Test resolution, TCP handshake, TLS chain, and packet size separately — never guess the layer!

### 4. Commands & Tools to Investigate
```bash
# Layer 1: DNS
dig <API_FQDN> +trace +short
dig @10.0.0.10 <SERVICE>.default.svc.cluster.local

# Layer 2: TCP & TLS Chain + Expiry
nc -vz -w 3 <HOST> 443
echo | openssl s_client -connect <HOST>:443 -servername <HOST> 2>/dev/null |
  openssl x509 -noout -subject -issuer -dates

# Layer 3: Socket state & conntrack pressure
ss -s
ss -tan | awk '{print $1}' | sort | uniq -c | sort -rn
sudo sysctl net.netfilter.nf_conntrack_count net.netfilter.nf_conntrack_max

# Layer 4: MTU probe (Linux)
ping -M do -s 1472 -c 3 <TARGET_IP>
```

### 5. How to Interpret Output
- `NXDOMAIN` → record missing or queried wrong DNS zone (public vs. Private DNS Zone!).
- `SERVFAIL` → upstream resolver down, broken DNSSEC, or firewall blocking UDP/TCP 53.
- `ss -tan` with tens of thousands in `TIME_WAIT` / `SYN_SENT` → missing HTTP keep-alive/pooling or SNAT/firewall drop.
- `ping -M do -s 1472` failing with `Frag needed` → MTU blackhole inside overlay/VPN tunnel.

### 6. Step-by-Step Diagnosis
1. Isolate layer: DNS → TCP 3-way handshake → TLS handshake → HTTP response.
2. Verify both **internal VNet DNS** and **public DNS**.
3. Check outbound NAT Gateway / LB SNAT metrics for port exhaustion.

### 7. Immediate Mitigation
- Bypass broken upstream DNS with verified resolver temporarily; flush stale DNS cache.
- Attach **Azure NAT Gateway** (64,000 SNAT ports per public IP) if outbound SNAT is exhausted.
- Rotate expired TLS certificate in Key Vault / App Gateway / cert-manager immediately.

### 8. Permanent Resolution
- Enforce HTTP connection pooling/keep-alive in microservices.
- Automate TLS lifecycle with **cert-manager** or **Azure Key Vault auto-rotation** + monitoring.
- Standardize Azure Private DNS Zone links inside Terraform hub-and-spoke modules.

### 9. Preventive Controls & Alerts
- Blackbox Exporter TLS expiry alert at **< 30 days (warning)** and **< 7 days (critical)**.
- Azure Monitor alert on `SNAT Connection Count` / `Failed SNAT Connections > 0`.

### 10. Realistic Production Incident Scenario
After migrating an external FHIR partner call from a VM to 80 AKS replicas without a NAT Gateway, outbound calls start timing out every afternoon peak. `ss` looks fine inside pods, yet Azure Load Balancer shows **failed SNAT port allocations**. Attaching NAT Gateway + enabling HTTP keep-alive resolves the outage permanently.

### 11. RCA & Interview Questions
- **Q1:** Walk through diagnosing a timeout between Pod A and an external HTTPS API layer by layer.
- **Q2:** Why does SNAT exhaustion hurt stateless microservices under sudden autoscaling?

---

## Official References
- Linux Performance / `man7`: https://man7.org/linux/man-pages/
- Azure NAT Gateway & SNAT Troubleshooting: https://learn.microsoft.com/en-us/azure/load-balancer/troubleshoot-outbound-connection
- OpenSSL Documentation: https://docs.openssl.org/
- Microsoft Learn — Troubleshooting Windows Services & IIS: https://learn.microsoft.com/en-us/troubleshoot/windows-server/

---

## Practical Self-Check Exercises
1. **Exercise 1 (Linux Inodes vs Disk):** On a Linux/WSL2 host, compare `df -h` and `df -i`, and explain how to locate the single directory holding millions of tiny files without running out of RAM.
2. **Exercise 2 (DNS & TLS):** Run `dig +short example.com` and `openssl s_client -servername example.com -connect example.com:443 </dev/null 2>/dev/null | openssl x509 -noout -dates` and identify the exact expiry date.
3. **Exercise 3 (Windows Event & Port Triage):** Write the PowerShell commands to check whether TCP port `6380` is reachable and list the top 5 memory-consuming services.
