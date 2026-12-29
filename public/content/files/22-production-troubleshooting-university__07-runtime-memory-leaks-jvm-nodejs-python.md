# Runtime Memory Leak Diagnosis — JVM, Node.js & Python (Heap Dumps & Profiling)

> **Level 4–5 · Module 22.7** · Once Lesson 22.6 proves `anon` / RSS memory is climbing linearly, use this guide to capture **safe heap dumps and native profiles** inside live Kubernetes pods for **JVM (Java 17/21)**, **Node.js (V8)**, and **Python (CPython / FastAPI / ML)** — without blindly killing pods or dropping user traffic.

---

## 0. Safe Live-Pod Capture Procedure in Kubernetes (Do This First!)

Never run a full heap dump on a pod currently serving peak production traffic if it can pause the process (Stop-the-World) or exhaust `limits.memory`!

```bash
# 1. Isolate ONE leaking pod from the Service WITHOUT deleting it
# (Replace selector label key/value so the pod keeps running & holding leaked state)
kubectl label pod <POD> -n <NS> app=orders-api-debug --overwrite

# 2. Verify it disappeared from live Service Endpoints (zero user impact!)
kubectl get endpoints <SERVICE> -n <NS>

# 3. Check container disk space before writing multi-GB heap dumps!
kubectl exec <POD> -n <NS> -- df -h /tmp
```
*(After capturing diagnostics, delete the isolated pod so the Deployment's ReplicaSet replaces it cleanly with a fresh healthy instance — and delete your temporary dump files!)*

> **Security Warning:** Heap dumps contain **raw in-memory secrets, JWTs, API keys, and customer/PHI data**! Encrypt dumps, restrict download access to SecOps-approved storage, never attach heap dumps to public tickets, and delete them immediately after analysis.

---

## 1. JVM Memory Leak Diagnosis (Java 17/21, Spring Boot, Tomcat)

### Understanding Total JVM Container Memory (Why Heap ≠ Container RAM!)
```text
Total Container RSS (must stay < limits.memory)
  = Heap (-Xmx / MaxRAMPercentage)
  + Metaspace (loaded classes; -XX:MaxMetaspaceSize)
  + CodeCache (JIT compiled code)
  + Thread Stacks (~1 MiB × thread count; -Xss)
  + Direct ByteBuffers (Netty / NIO / Kafka / HTTP clients; -XX:MaxDirectMemorySize)
  + Native C/JNI memory (TLS, compression, glibc arenas)
```
**Container-Safe JVM Sizing Rule:** Never set `-XX:MaxRAMPercentage=90+`. Start around **`65–70%`** (e.g., for `limits.memory: 2Gi`, heap caps ~`1.3–1.4Gi`, leaving `600–700Mi` headroom for Metaspace, threads, Direct buffers, and native overhead).

### Step-by-Step JVM Investigation Commands
```bash
# 1. Check live GC cycles & whether Old Gen (O) drops back down after Full GC (FGC)
jstat -gcutil <PID> 2000 10

# 2. Check class histogram (fast, low-overhead — shows top object counts & bytes!)
jcmd <PID> GC.class_histogram | head -n 30

# 3. Check Native Memory Tracking (requires startup flag: -XX:NativeMemoryTracking=summary)
jcmd <PID> VM.native_memory summary
# Compare baseline over time to find OFF-HEAP leaks!
jcmd <PID> VM.native_memory baseline
# ...wait 1 hour...
jcmd <PID> VM.native_memory summary.diff

# 4. Capture full HPROF heap dump for Eclipse MAT / VisualVM (only on isolated pod!)
jcmd <PID> GC.heap_dump /tmp/heap-$(date +%s).hprof

# 5. Low-overhead Java Flight Recorder (JFR) continuous capture (great for prod!)
jcmd <PID> JFR.start name=leak duration=10m settings=profile filename=/tmp/leak.jfr
```

### How to Interpret Output
- **`jstat -gcutil`:** If **`O` (Old Gen %)** stays at `95%+` **even after `FGC` (Full GC count) increments** → **true Java Heap leak**.
- **`GC.class_histogram`:** Seeing `byte[]`, `char[]`, `java.util.HashMap$Node`, or `org.hibernate...` exploding in instance count points directly to the leaking type.
- **`VM.native_memory summary.diff`:** Heap looks flat while `Internal`, `Thread`, `Class` (Metaspace), or `Direct` grows → **off-heap / native / thread leak** (a heap dump will NOT show it!).
- **Eclipse MAT Workflow:** Open `.hprof` → **Leak Suspects Report** → **Dominator Tree** → sort by **Retained Heap** → inspect *Path to GC Roots (exclude weak/soft references)*.

### Top 5 Classic JVM Production Leaks
1. **Unbounded static `Map` / cache** without TTL or max-size eviction (use Caffeine / Redis).
2. **`ThreadLocal` values** not calling `.remove()` inside pooled Tomcat/worker threads.
3. **Unclosed `InputStream`, JDBC `Connection`, HTTP responses** or Netty `ByteBuf` ref-count leaks.
4. **ClassLoader / Metaspace leak** on repeated hot reloads or dynamic proxy/Groovy script compilation.
5. **Spring / Micrometer high-cardinality metric tags** (e.g., `user_id` or raw URL UUIDs in Prometheus labels — grows unbounded inside JVM memory AND crashes Prometheus!).

---

## 2. Node.js (V8) Memory Leak Diagnosis

### Understanding Node.js Container Memory
```text
Total Container RSS
  = V8 Heap (heapTotal / heapUsed; --max-old-space-size in MiB)
  + External / ArrayBuffers (Buffers, sharp/image processing, native C++ addons)
  + Stack + Code + Native libraries
```
**Container-Safe Rule:** On a `1Gi` container, set `NODE_OPTIONS="--max-old-space-size=640"` (leaving ~380Mi for Buffers, native addons, and OS overhead).

### Step-by-Step Node.js Investigation Commands
```bash
# 1. Trigger a V8 heap snapshot on demand via signal (Node 12+, add flag at startup!)
# Startup flag: node --heapsnapshot-signal=SIGUSR2 --heapsnapshot-near-heap-limit=2 server.js
kill -USR2 <PID>    # Writes Heap.<timestamp>.<pid>.heapsnapshot to cwd (check disk!)

# 2. Check process.memoryUsage() quickly without dumping full heap (inside app / diagnostic route)
# { rss, heapTotal, heapUsed, external, arrayBuffers }

# 3. Attach Chrome DevTools securely via kubectl port-forward (ONLY on isolated pod!)
# Send SIGUSR1 to enable inspector on localhost:9229 WITHOUT exposing publicly:
kill -USR1 <PID>
kubectl port-forward pod/<POD> -n <NS> 9229:9229
# Then open chrome://inspect -> Remote Target -> Memory tab
```

### The 3-Snapshot Diff Technique (Gold Standard in Node.js)
1. Take **Snapshot 1** (warm baseline after initial traffic).
2. Run steady traffic / repeat suspected endpoint 500×. Force GC in DevTools (trash icon) → take **Snapshot 2**.
3. Repeat traffic another 500× → Force GC → take **Snapshot 3**.
4. Select **Snapshot 3** → filter **"Objects allocated between Snapshot 1 and 2"**! Any object created during step 2 that **still survives in step 3** is a strong leak candidate. Inspect its **Retainers** path!

### Top 5 Classic Node.js Leaks
1. **Global/module-level caches or arrays** growing without eviction.
2. **EventEmitter listeners** added per request without `.off()` / `.removeListener()` (`MaxListenersExceededWarning`).
3. **Closures capturing large request/response objects** inside timers (`setInterval`) or global Promises.
4. **Unconsumed HTTP / file streams** holding `Buffer` objects inside `external` / `arrayBuffers`.
5. **High-cardinality OpenTelemetry / Prometheus metric registries** kept in memory.

---

## 3. Python (CPython / FastAPI / AI Workers) Memory Leak Diagnosis

### Why Python Memory Diagnosis Trips Engineers Up
In Python, memory leaks come in **two completely different flavors**:
1. **Pure Python object retention** (detected by `tracemalloc` and `gc.get_objects()`).
2. **Native C-extension leaks or glibc fragmentation** (`NumPy`, `PyTorch`, `Pillow`, `lxml`, `grpcio`, `cryptography`, `libssl`) — **invisible to `tracemalloc`**, caught only by **`memray`**, RSS comparison, or `MALLOC_ARENA_MAX`!

### Step-by-Step Python Investigation Commands
```bash
# 1. Inspect live Python + native stack/memory with memray (best modern profiler!)
# Install in debug/staging container: pip install memray
memray run --native -o /tmp/profile.bin -m uvicorn app.main:app
# Or attach to an already-running PID (Linux with ptrace permission):
memray attach <PID> -o /tmp/live.bin --duration 60
memray flamegraph /tmp/live.bin -o /tmp/mem-flamegraph.html

# 2. Pure Python snapshot diffing via tracemalloc (built into stdlib — zero extra installs!)
python3 - <<'EOF'
import tracemalloc, time
tracemalloc.start(25)
s1 = tracemalloc.take_snapshot()
# ... run your request loop here ...
s2 = tracemalloc.take_snapshot()
for stat in s2.compare_to(s1, 'lineno')[:10]:
    print(stat)
EOF

# 3. Check glibc arena fragmentation (often cuts multi-threaded Python RSS 20-40%!)
# Add env var in Kubernetes Deployment and benchmark:
# MALLOC_ARENA_MAX=2
```

### Top 5 Classic Python / FastAPI Production Leaks
1. **Unbounded `@lru_cache` without `maxsize`**, or putting `self` (instance methods) in `lru_cache` (retains whole object forever!).
2. **Creating a new `aiohttp.ClientSession` / `httpx.AsyncClient` / `boto3` client per request** instead of reusing via FastAPI `lifespan`.
3. **Unfreed ML tensors / GPU-to-CPU reference retention** (e.g., accumulating `loss` tensors instead of `.item()` or `with torch.no_grad():`).
4. **Module-level lists/dicts storing request logs or telemetry buffers** when downstream exporters return HTTP 429/500.
5. **Reference cycles with `__del__` / unclosed generators** holding large DataFrames in memory.

---

## 4. Runtime Diagnostic Comparison Cheat Sheet

| Runtime | Primary Container Flag | Heap / Snapshot Tool | Native / Off-Heap Tool | Best Production-Safe Profiler |
| :--- | :--- | :--- | :--- | :--- |
| **JVM (Java 17/21)** | `-XX:MaxRAMPercentage=70` | `jcmd GC.heap_dump` + Eclipse MAT | `jcmd VM.native_memory` (NMT) | Java Flight Recorder (`JFR`) |
| **Node.js (V8)** | `--max-old-space-size=640` | `--heapsnapshot-signal=SIGUSR2` / DevTools | `process.memoryUsage().external` + `perf` | 3-Snapshot Diff (isolated pod) |
| **Python (CPython)** | `MALLOC_ARENA_MAX=2` (test!) | `tracemalloc` + `gc` | `memray --native` | `memray attach` / `py-spy` |

---

## 5. Realistic Production Incident Scenario
A FastAPI + OpenTelemetry service running on Python 3.12 keeps climbing from `420Mi` to `1.5Gi` every 10 hours. Running `tracemalloc` inside staging shows only `38Mi` of Python objects allocated — engineers initially think there is **no Python leak**. Switching to **`memray --native`** reveals `libxml2` / OpenTelemetry gRPC C buffers retaining **1.1Gi** outside Python's object allocator when the collector stalls. Pinning the patched SDK and adding a bounded export queue eliminates the leak permanently.

## 6. Hands-On Self-Check Exercises
1. **Check:** Write a 10-line Python script that intentionally appends strings to a global list inside a loop and catches the exact leaking line number using `tracemalloc.take_snapshot().compare_to(...)`.
2. **Check:** Explain why capturing a `jcmd GC.heap_dump` on a **live serving** `2Gi` pod carrying `1.6Gi` heap risks immediately causing an outage — and how label isolation avoids it.
3. **Check:** In Node.js, why does a `memory leak` caused by unclosed file `Buffer` streams sometimes leave `heapUsed` completely flat while `rss` hits `limits.memory`?

## 7. Official References
- Java `jcmd` & Native Memory Tracking: https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html
- Node.js Debugging & Heap Snapshots: https://nodejs.org/en/learn/getting-started/debugging
- Python `tracemalloc` Documentation: https://docs.python.org/3/library/tracemalloc.html
- Bloomberg `memray` Profiler: https://bloomberg.github.io/memray/

## 8. Interview Questions
1. **A Java pod has `-XX:MaxRAMPercentage=85` inside a `2Gi` container and still OOMKills even though heap never passes `1.7Gi`. Explain why.**
2. **Walk through the Chrome DevTools 3-snapshot diff method for finding a Node.js memory leak.**
3. **Why does `tracemalloc` miss memory leaks in NumPy, PyTorch, or gRPC Python services, and what tool do you use instead?**
4. **Why must heap dumps from HIPAA/PCI production pods be treated as sensitive secrets?**
