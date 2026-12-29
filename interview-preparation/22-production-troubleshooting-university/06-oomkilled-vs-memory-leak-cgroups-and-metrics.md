# OOMKilled Investigation vs. Memory Leak Diagnosis — Linux cgroups & Container Memory Metrics

> **Level 4 · Module 22.6** · Fills the critical audit gap between *confirming an `OOMKilled` event* and *actually diagnosing a memory leak* inside Linux containers and Kubernetes.

---

## 1. Why `OOMKilled` ≠ Memory Leak (The Core Mental Model)

Most engineers stop investigating once they see `Reason: OOMKilled (Exit Code 137)` and blindly double `limits.memory`. That is a classic production anti-pattern. **`OOMKilled` is only the termination event** — it tells you the container crossed its cgroup memory ceiling, **not why**.

| Dimension | OOMKilled Investigation (Triage) | Memory Leak Diagnosis (Root Cause) |
| :--- | :--- | :--- |
| **Question answered** | *Why did this pod restart just now?* | *Why does retained memory keep growing under steady load?* |
| **Typical duration** | Minutes (immediate incident mitigation) | Hours to days (baseline comparison + profiling) |
| **Key signal** | `Last State: Terminated / OOMKilled / 137`, `oom_kill` counter | Positive non-zero slope of post-GC live memory / RSS across hours |
| **Non-leak causes of OOM** | Undersized `limits.memory`, sudden traffic burst, large batch payload, JVM heap exceeding container limit, uncached file upload, concurrent requests | Unbounded in-memory cache, unclosed DB/HTTP handles, retained closures/ThreadLocals, C-extension leak, ClassLoader leak |
| **Correct fix** | Right-size limit, bound concurrency, tune runtime heap flags (`MaxRAMPercentage`, `--max-old-space-size`) | Fix object retention in code, bound cache with TTL/LRU, close resources, downgrade leaky SDK |
| **What happens if you double the limit?** | Completely fixes an *undersized limit* | **Only delays the crash** (e.g., crashes every 12h instead of every 6h) and inflates cloud spend |

### Quick Decision Flowchart

```mermaid
flowchart TD
  OOM[Pod Terminated: OOMKilled / Exit 137] --> Curve{Inspect 24h memory working set<br/>under steady traffic}
  Curve -- "Flat plateau near limit,<br/>spikes only on traffic/batch" --> Size["Undersized Limit or Spike:<br/>Right-size limits, tune runtime heap,<br/>cap batch/request concurrency"]
  Curve -- "Steady climb to limit,<br/>drops only on pod restart" --> Leak["Suspected Memory Leak:<br/>Check cgroup breakdown (anon vs file vs kernel)"]
  Curve -- "Sudden jump after deploy<br/>to a higher stable plateau" --> Warmup["Cache / Runtime Warmup:<br/>Compare against expected baseline,<br/>verify post-warmup plateau"]
  Leak --> Layer{Which cgroup bucket grows?}
  Layer -- "anon / RSS" --> Runtime["Application Heap or Native Leak<br/>(see Lesson 22.7: JVM / Node.js / Python)"]
  Layer -- "slab / kernel / sock" --> Kernel["Kernel / Socket / FD / dentry leak<br/>(check open FDs, epoll, cgroup slab)"]
  Layer -- "file (inactive)" --> PageCache["Unbounded temp files / mmap I/O<br/>(normally reclaimable unless dirty/tmpfs!)"]
```

---

## 2. Linux cgroups v1 vs. v2 Memory Accounting

Kubernetes relies on Linux **control groups (cgroups)** on each node to enforce `resources.limits.memory`. If you read the wrong metric or cgroup file, you will misdiagnose healthy page cache as a leak — or miss a real kernel/tmpfs leak.

| Concept | cgroups v1 (Legacy nodes) | cgroups v2 (Modern AKS/EKS/GKE) | Meaning |
| :--- | :--- | :--- | :--- |
| **Hard limit** | `memory.limit_in_bytes` | `memory.max` | Container killed when reclaim cannot stay under this |
| **Current usage** | `memory.usage_in_bytes` | `memory.current` | Total charged memory (includes reclaimable file cache!) |
| **Detailed breakdown** | `memory.stat` | `memory.stat` | Separates `anon`, `file`, `kernel`, `slab`, `sock`, `shmem` |
| **OOM events** | `memory.oom_control` | `memory.events` (`oom`, `oom_kill`) | Exact kernel OOM killer invocation counts |
| **Peak usage** | `memory.max_usage_in_bytes` | `memory.peak` (kernel 5.19+) | High-water mark since container boot |

### Reading cgroup Memory Inside a Container (Safe Read-Only Commands)

```bash
# Detect cgroup version inside the container (if /sys/fs/cgroup/cgroup.controllers exists -> v2)
ls -la /sys/fs/cgroup/cgroup.controllers

# cgroups v2: inspect limit, current usage, OOM kill events, and breakdown
cat /sys/fs/cgroup/memory.max
cat /sys/fs/cgroup/memory.current
cat /sys/fs/cgroup/memory.events
grep -E '^(anon|file|inactive_file|active_file|shmem|slab|kernel|sock) ' /sys/fs/cgroup/memory.stat

# cgroups v1 fallback
cat /sys/fs/cgroup/memory/memory.limit_in_bytes
cat /sys/fs/cgroup/memory/memory.usage_in_bytes
grep -E '^(rss|cache|inactive_file|active_file|shmem) ' /sys/fs/cgroup/memory/memory.stat
```

### How to Interpret Each `memory.stat` Bucket (Critical!)
- **`anon` (v2) / `rss` (v1):** Heap, thread stacks, anonymous `mmap` allocations, native C/C++ `malloc` buffers. **Cannot be dropped by the kernel** — if `anon` climbs steadily, you have a true app/native memory leak!
- **`file` (v2) / `cache` (v1):** Linux page cache from reading/writing files. **Mostly reclaimable** (`inactive_file`) under pressure — rising `file` cache alone does **not** mean a leak.
- **`shmem` (tmpfs / `emptyDir: { medium: Memory }`):** Stored in RAM and **NOT reclaimable**! Writing logs or large uploads into a memory-backed `emptyDir` or `/dev/shm` causes silent OOMKills even when your app heap looks empty!
- **`slab` / `kernel` / `sock`:** Kernel memory (socket buffers, dentries, inodes, eBPF maps). Growth signals unclosed TCP sockets, massive tiny-file creation, or FD leaks.

### Checking Node-Level Kernel OOM Killer Logs (`dmesg`)
Sometimes a **host-level** OOM kill happens because of node overcommit (pods without memory limits or `BestEffort` QoS), or you want to confirm whether the **container cgroup** or **host kernel** killed the process:

```bash
# On the worker node (or via kubectl debug node/<node> -it --image=busybox)
dmesg -T | grep -iE 'killed process|out of memory|oom-kill' | tail -n 20
```
*Interpretation:*
- `oom-kill:constraint=CONSTRAINT_MEMCG` → **Container hit its own `limits.memory`** (fix container/app).
- `oom-kill:constraint=CONSTRAINT_NONE` → **Entire node ran out of RAM** (host pressure / missing limits / noisy neighbor).

---

## 3. Container Memory Metrics Deep Dive (cAdvisor / kubelet / Prometheus)

One of the most common SRE mistakes is alerting on the wrong Prometheus metric:

| Metric | What It Actually Measures | Should You Alert On It? |
| :--- | :--- | :--- |
| `container_memory_usage_bytes` | Everything charged to cgroup **including reclaimable page cache (`inactive_file`)** | **No** — triggers false alarms on I/O-heavy pods that read large files! |
| `container_memory_working_set_bytes` | `usage_bytes - inactive_file` (exact metric used by `kubectl top` & kubelet OOM eviction decisions!) | **Yes** — primary metric for OOM proximity & leak slope |
| `container_memory_rss` | Anonymous non-file-backed memory (closest signal to true app heap + native memory) | **Yes** — best metric to isolate leaks from disk cache warmup |
| `container_memory_cache` | File-backed page cache | Diagnostic only (explains gap between `usage` and `working_set`) |
| `container_oom_events_total` (or `kube_pod_container_status_last_terminated_reason{reason="OOMKilled"}`) | Confirmed OOMKill events | **Yes** — immediate pager / SLO correlation |

> **Why `kubectl top pod` ≠ App `free -m` ≠ `usage_bytes`:** `kubectl top pod` reports **`working_set_bytes`**. Inside the container, legacy tools (`free`, `top`, `ps`) read host `/proc/meminfo` (unless LXCFS is mounted), showing the **node's** RAM instead of the container's cgroup limit!

---

## 4. Separating Memory Leaks from Cache Warmup, GC Delay & Fragmentation

Before filing a P1 bug claiming "memory leak," check these 4 impostors:

1. **Legitimate Cache Warmup:** Memory jumps quickly during the first 10–30 minutes after boot, then **flattens cleanly** below limit. (Compare `working_set_bytes` at hour 2 vs. hour 12 vs. hour 24.)
2. **Lazy Garbage Collection (JVM / Node.js / Go):** Runtimes intentionally wait to run full GC until memory approaches the configured heap ceiling. You see a repeating **sawtooth** wave returning to the **same baseline floor** after every major GC. *A true leak has a **rising floor** after each full GC!*
3. **Malloc / Arena Fragmentation:** Short-lived variable-sized allocations leave holes in glibc/Python arenas that OS RSS never returns (`memory.current` high even when live heap objects are small). Test by comparing *app live heap* vs *container `anon`*.
4. **In-Memory Temp Files (`tmpfs` / `/dev/shm`):** App writes temp PDFs, Chromium tabs, or Prometheus TSDB chunks into memory-backed volumes (`shmem`), appearing as container OOM without showing up in heap dumps!

---

## 5. Essential Diagnostic Workflow (End-to-End)

### Step 1: Confirm Exact Termination Reason & Blast Radius
```bash
kubectl get pods -n <NS> -o custom-columns='NAME:.metadata.name,RESTARTS:.status.containerStatuses[0].restartCount,LAST_REASON:.status.containerStatuses[0].lastState.terminated.reason,EXIT:.status.containerStatuses[0].lastState.terminated.exitCode'
kubectl describe pod <POD> -n <NS> | grep -A 15 "Last State"
```

### Step 2: Check Multi-Hour PromQL Signals
```promql
# 1. Working set % of container memory limit
sum by (pod, container) (
  container_memory_working_set_bytes{namespace="<NS>", container!=""}
)
/
sum by (pod, container) (
  kube_pod_container_resource_limits{namespace="<NS>", resource="memory", container!=""}
)

# 2. Leak slope detector: bytes/sec growth over 6 hours (positive sustained slope = leak candidate)
deriv(
  container_memory_rss{namespace="<NS>", container!=""}[6h]
) > 0

# 3. Hours until OOM predicted from 2h trend
predict_linear(
  container_memory_working_set_bytes{namespace="<NS>", container!=""}[2h], 6 * 3600
)
> on (pod, container)
kube_pod_container_resource_limits{namespace="<NS>", resource="memory", container!=""}
```

### Step 3: Isolate One Pod & Inspect Inside Without Restarting
Use an **ephemeral debug container** (`kubectl debug`) if your distroless/minimal image lacks shell tools:
```bash
kubectl debug -it <POD> -n <NS> --image=busybox:1.36 --target=<CONTAINER> -- sh
# Inside debug container: inspect cgroup v2 stats & process RSS
cat /proc/1/status | grep -E 'VmRSS|VmSize|VmSwap|Threads'
ls -l /proc/1/fd | wc -l
```
*(Proceed to **Lesson 22.7** for JVM `jcmd`, Node.js V8 heap snapshots, and Python `tracemalloc`/`memray`.)*

---

## 6. Common Beginner & Senior Mistakes
1. **Alerting on `container_memory_usage_bytes` instead of `working_set_bytes`** → constant false-positive pages during file reads or backups.
2. **Assuming `OOMKilled` always means a code leak** → missing JVM `-XX:MaxRAMPercentage`, burst concurrency, or uploading 500MB files into RAM buffers.
3. **Forgetting `shmem` / `emptyDir: { medium: Memory }`!** → app heap looks spotless in heap dumps while pod keeps OOMing.
4. **Comparing RSS directly against `free -m` inside container** → reads node RAM, not cgroup limit!
5. **Forgetting `limits.memory` entirely** → allows one leaking pod to trigger `CONSTRAINT_NONE` node-wide OOM killing healthy neighbors (`CoreDNS`, payment APIs).

---

## 7. Realistic Production Incident Scenario
An internal reporting microservice (Python FastAPI) OOMKills every 14 hours on AKS (`limits.memory: 2Gi`). Engineers initially bump the limit to `4Gi` — it simply delays OOMKills to every 28 hours. Inspecting `memory.stat` shows `anon` growing by **~140 MiB/hour** while `file` cache stays flat at `45 MiB`, ruling out page cache. Comparing `container_memory_rss` with `deriv(...[6h])` proves a positive linear leak starting immediately after deploy `v3.8.0`. Isolating one canary pod and capturing a native+Python profile (covered in Lesson 22.7) pinpoints an unclosed `aiohttp.ClientSession` created per request holding TLS buffers in C memory.

---

## 8. Hands-On Self-Check Exercises
1. **Check:** On a Linux/WSL2 machine or `kind` pod, inspect `/sys/fs/cgroup/memory.stat` before and after running `dd if=/dev/zero of=/tmp/testfile bs=1M count=50`. Which bucket increases — `anon` or `file` (or `shmem` if `/tmp` is tmpfs)?
2. **Check:** Write a PromQL query that alerts only when a pod's **predicted** working set in 4 hours exceeds `limits.memory` **and** its `container_memory_rss` grew more than 20 MiB over the last 2 hours.
3. **Explain in 30 seconds:** Why can a healthy Java service show `working_set_bytes` at 78% of `limits.memory` for 10 days straight with zero restarts, whereas a leaking service at 55% triggers a P2 investigation?

## 9. Official References
- Linux Kernel cgroups v2 Memory Controller: https://docs.kernel.org/admin-guide/cgroup-v2.html#memory
- Kubernetes Resource Management & OOM Handling: https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/
- Kubernetes Ephemeral Debug Containers (`kubectl debug`): https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/
- Google cAdvisor Container Metrics Reference: https://github.com/google/cadvisor/blob/master/docs/storage/prometheus.md

## 10. Interview Questions
1. **Explain the difference between investigating an `OOMKilled` event and diagnosing a memory leak.**
2. **Why does `container_memory_usage_bytes` frequently exceed `container_memory_working_set_bytes`, and which one matches `kubectl top pod`?**
3. **What is the difference between `CONSTRAINT_MEMCG` and `CONSTRAINT_NONE` in node `dmesg` output?**
4. **Why should you inspect `shmem` in `memory.stat` when a container OOMKills despite having a small application heap?**
