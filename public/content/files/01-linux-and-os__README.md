# Linux & Windows Server Operations

> **Level 1 · Prerequisites:** None (Zero-to-Hero Foundation) · **Estimated Time:** 35 minutes
>
> **Resume Alignment:** Daily production troubleshooting across **Linux (Ubuntu/CentOS)** AKS nodes/VMs and **Windows Server** scheduled jobs/IIS/services migrated toward AKS containers.

## Learning Objectives
1. Explain how an operating system manages **processes, memory, disks, file descriptors, and network sockets**.
2. Run a structured **USE Method** (Utilization, Saturation, Errors) triage on Linux nodes in under 5 minutes.
3. Diagnose **zombie processes, inode exhaustion, deleted-open-file disk leaks, and OOM kills**.
4. Triage **Windows Server services, Event Viewer logs, scheduled tasks, and TCP connectivity** with PowerShell.
5. Differentiate healthy CPU load from I/O wait stalls and container cgroup throttling.

## 1. Plain-English Mental Model: What the OS Actually Does
Think of an operating system as a **building manager** coordinating four shared resources so programs (apps, databases, containers) do not collide:
- **CPU (Workers):** Executes instructions. A high *load average* can mean busy workers *or* workers stuck waiting on slow disks (`D` state).
- **RAM (Workbench):** Fast working memory. When RAM fills up, Linux either swaps pages to disk (slow) or invokes the **OOM Killer** to terminate a process so the whole server survives.
- **Disk & Filesystem (Filing Cabinet):** Stores files *and* **inodes** (metadata index cards). Even with free GBs, running out of inodes stops new files from being created.
- **Network Sockets & File Descriptors (Phone Lines):** Every open file, pipe, and TCP connection consumes one **file descriptor (FD)**. Hitting `ulimit -n` triggers `Too many open files` (`EMFILE`).

```mermaid
flowchart TB
    App[Applications & Containers] --> Syscall[Kernel System Calls]
    Syscall --> Sched[CPU Scheduler & cgroups]
    Syscall --> VMM[Virtual Memory & Page Cache]
    Syscall --> VFS[VFS / Filesystem & Inodes]
    Syscall --> Net[TCP/IP Stack & Sockets]
```

## 2. The USE Method First-5-Minutes Linux Triage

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

**How to Read `vmstat 1 5` Quickly:**
- `r` consistently higher than your CPU core count → **CPU saturation** (requests queuing).
- `b` > 0 and `wa` > 20% → **disk/I/O bottleneck** (processes sleeping in uninterruptible I/O wait).
- Non-zero `si`/`so` → **memory thrashing** (swapping to disk; disastrous for latency-sensitive databases and AKS nodes).
- `id` low with high `sy` → excessive **kernel system calls**, context switching, or packet processing overhead.

## 3. File Descriptors, Zombie Processes & Disk Mysteries

- **High open files (`EMFILE: Too many open files`):** Check `ulimit -n` and `/proc/<PID>/limits`; inspect `lsof -p <PID> | wc -l`.
- **Zombie processes (`Z` state):** Already exited; waiting for parent to call `wait()`. You cannot `kill -9` a zombie directly — investigate or restart the parent PID (`ps -eo pid,ppid,stat,comm | awk '$3 ~ /Z/'`).
- **Disk full but `du -sh /*` looks small:** Deleted open log file still held by a running process → find via `lsof +L1` and truncate/restart the service cleanly.
- **Permission denied on executables/scripts:** Check ownership and mode bits (`ls -la`), verify parent directory execute bit (`+x`), and confirm SELinux/AppArmor isn't blocking access (`ausearch -m avc -ts recent` on RHEL/CentOS).

```bash
# Find top 10 directories consuming space on root
du -xhd 1 /var | sort -hr | head -n 10

# Inspect deleted files still held open (common culprit when df disagrees with du)
lsof +L1 | head -n 20

# Inspect zombie processes and their parent PIDs
ps -eo pid,ppid,stat,comm | awk '$3 ~ /Z/'

# Check per-process file descriptor count vs soft/hard limits
cat /proc/<PID>/limits | grep -i "open files"
ls /proc/<PID>/fd | wc -l
```

## 4. Windows Server Triage (Scheduled Jobs, IIS & Services)

Many enterprise healthcare and banking estates still run legacy Windows Server workloads alongside Kubernetes. Use PowerShell instead of clicking through ten GUI consoles:

```powershell
# Inspect stopped automatic services
Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' }

# Check recent Application & System critical/error events
Get-WinEvent -FilterHashtable @{LogName='System'; Level=1,2; StartTime=(Get-Date).AddHours(-6)} -MaxEvents 25

# Audit scheduled tasks and last exit codes (0 = success)
Get-ScheduledTask | Get-ScheduledTaskInfo |
  Sort-Object LastRunTime -Descending |
  Select-Object TaskName, LastRunTime, LastTaskResult -First 20

# Check disk free space across all fixed drives
Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" |
  Select-Object DeviceID,
    @{N='SizeGB';E={[math]::Round($_.Size/1GB,1)}},
    @{N='FreeGB';E={[math]::Round($_.FreeSpace/1GB,1)}},
    @{N='FreePct';E={[math]::Round(($_.FreeSpace/$_.Size)*100,1)}}

# Test TCP connectivity & DNS (replaces telnet)
Test-NetConnection -ComputerName <HOST> -Port 443
Resolve-DnsName <HOST>
```

## 5. Common Mistakes & Troubleshooting Matrix

| Symptom | Common Mistake | Correct Diagnosis & Fix |
| :--- | :--- | :--- |
| `No space left on device` when `df -h` shows 40% free | Expanding the disk blindly | Run `df -i`; tiny cache/session files exhausted inodes. Clean up directory or recreate FS with higher inode ratio. |
| `df -h` shows 100% full, `du -sh /*` shows 20% | Ignoring unlinked open files | Run `lsof +L1`. Restart or reload the owning service so the kernel frees the blocks (never rely solely on `rm`). |
| App refuses new connections with `EMFILE` | Raising only host `sysctl` without checking unit limits | Update `LimitNOFILE=` in the systemd unit / container ulimit **and** verify `fs.file-max`. |
| Running `kill -9` on a `<defunct>` zombie process | Treating zombies as live runaway processes | Zombies consume almost no RAM/CPU; inspect/fix or restart the **parent PID** (`ppid`) failing to reap children. |
| High Linux `load average` with only 15% CPU usage | Assuming CPU cores need upgrading | Inspect `vmstat` (`b`, `wa`) and `iostat -xz`; processes are stuck in uninterruptible disk/NFS I/O wait (`D` state). |
| Using `netstat` / `telnet` on minimal images | Relying on legacy net-tools | Use `ss -tulnp` on Linux and `Test-NetConnection` on Windows Server. |

## 6. Practical Self-Check Exercises

1. **Disk Full Mystery (Hands-On):** On a disposable Linux VM, create a 200 MB temp file, keep it open with `tail -f /tmp/big.log &`, then `rm /tmp/big.log`. Confirm `df -h` vs `du -sh /tmp` disagree, locate the unlinked FD via `lsof +L1`, then kill the `tail` process and verify `df -h` recovers.
2. **Inode vs Block Check:** Explain verbally in 30 seconds why millions of 1-byte files can break a filesystem long before disk bytes hit 100%, and which command exposes it immediately.
3. **USE Method Interview Drill:** Your API latency jumps from 80 ms to 4 s on one AKS node. Write the exact 5 commands you run in order to separate CPU throttling, memory pressure/OOM, disk latency, and TCP socket exhaustion.
4. **Windows Scheduled Task Triage:** What does `LastTaskResult = 0x1` or `2147942402` tell you, and which PowerShell command pulls matching errors from the last 6 hours without opening Event Viewer?

## 7. Official References
- systemd Documentation: https://systemd.io/
- Microsoft PowerShell Docs: https://learn.microsoft.com/en-us/powershell/
- Linux `man7` Pages (`vmstat`, `ss`, `lsof`, `proc`): https://man7.org/linux/man-pages/
- Brendan Gregg — The USE Method: https://www.brendangregg.com/usemethod.html
- Microsoft Windows Server Troubleshooting: https://learn.microsoft.com/en-us/troubleshoot/windows-server/
