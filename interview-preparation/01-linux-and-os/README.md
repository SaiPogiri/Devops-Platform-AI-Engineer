# Linux & Windows Server Operations

> **Resume Alignment:** Daily production troubleshooting across **Linux (Ubuntu/CentOS)** AKS nodes/VMs and **Windows Server** scheduled jobs/IIS/services migrated toward AKS containers.

## 1. The USE Method First-5-Minutes Linux Triage

Always measure **Utilization**, **Saturation**, and **Errors** across CPU, memory, disk, and network:

```bash
# 1. Load average, uptime, CPU saturation
uptime
vmstat 1 5              # Watch r (run queue), b (blocked I/O), si/so (swap), wa (I/O wait)
mpstat -P ALL 1 3       # Per-core CPU usage & softirq storms

# 2. Memory & OOM killer events
free -h
dmesg -T | grep -iE 'oom|killed process|out of memory' | tail -n 20

# 3. Disk space, inodes, and I/O latency
df -hT
df -i                   # Exhausted inodes look like "No space left on device"!
iostat -xz 1 3          # Watch %util and await ms

# 4. Network sockets & listening ports (replaces deprecated netstat)
ss -tulnp
ss -s                   # Socket state summary (TIME_WAIT spikes?)

# 5. systemd & journalctl
systemctl --failed
journalctl -u kubelet -n 100 --no-pager
journalctl -p err -b    # All errors since current boot
```

## 2. File Descriptors, Zombie Processes & Permissions

- **High open files (`EMFILE: Too many open files`):** Check `ulimit -n` and `/proc/<PID>/limits`; inspect `lsof -p <PID> | wc -l`.
- **Zombie processes (`Z` state):** Already exited; waiting for parent to call `wait()`. You cannot `kill -9` a zombie directly — investigate or restart the parent PID (`ps -eo pid,ppid,stat,comm | awk '$3 ~ /Z/'`).
- **Disk full but `du -sh /*` looks small:** Deleted open log file still held by a running process → find via `lsof +L1` and truncate/restart the service cleanly.

## 3. Windows Server Triage (Scheduled Jobs & Services)

```powershell
# Inspect stopped automatic services
Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' }

# Check recent Application & System critical/error events
Get-WinEvent -FilterHashtable @{LogName='System'; Level=1,2; StartTime=(Get-Date).AddHours(-6)} -MaxEvents 25

# Audit scheduled tasks and last exit codes (0 = success)
Get-ScheduledTask | Get-ScheduledTaskInfo |
  Sort-Object LastRunTime -Descending |
  Select-Object TaskName, LastRunTime, LastTaskResult -First 20

# Test TCP connectivity & DNS (replaces telnet)
Test-NetConnection -ComputerName <HOST> -Port 443
Resolve-DnsName <HOST>
```

## 4. Official References
- systemd Documentation: https://systemd.io/
- Microsoft PowerShell Docs: https://learn.microsoft.com/en-us/powershell/
- Linux `man7` Pages: https://man7.org/linux/man-pages/
