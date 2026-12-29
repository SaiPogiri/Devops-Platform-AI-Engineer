# Production Troubleshooting University — Docker & Container Runtimes

> **Level 2–4 · Module 22.2** · Covers Docker Engine, containerd, cgroup v2, image pulls, signals, and filesystem issues with the **11-part Production Failure Framework**.

---

## Failure 1: Exit Code 137 vs. 143, PID 1 Signal Swallowing & OOMKilled

### 1. Symptoms & Business Impact
- Container stops suddenly with exit code `137` (or takes 30s to terminate on every rollout).
- Zero graceful shutdown logs: in-flight HTTP requests drop during rolling deploys (`502 Bad Gateway`).
- **Business Impact:** Failed user transactions during deployments; silent memory-kill loops.

### 2. Possible Root Causes
- **Exit 137 (`128 + 9` / `SIGKILL`):** Either kernel cgroup **OOMKilled**, or app ignored `SIGTERM` (`15`) for the grace period so runtime force-killed it!
- **Shell form `CMD sh -c "..."`:** `/bin/sh` runs as PID 1 and does **not** forward `SIGTERM` to Java/Python child processes.
- **Unbounded JVM/Node/Python heap** exceeding container memory limit.

### 3. How to Identify the Problem
Inspect `docker inspect` / `crictl inspect` `.State.OOMKilled` and `.State.ExitCode`, plus container shutdown timing.

### 4. Commands & Tools to Investigate
```bash
# Docker Engine forensics
docker inspect <CONTAINER> --format 'Exit={{.State.ExitCode}} OOM={{.State.OOMKilled}} Error={{.State.Error}}'
docker stats --no-stream
docker logs --tail 200 <CONTAINER>

# Containerd / node-level inspection (Kubernetes worker node)
sudo crictl ps -a | grep <APP>
sudo crictl inspect <CONTAINER_ID> | jq '.status.reason, .status.exitCode'
sudo dmesg -T | grep -i 'Memory cgroup out of memory' | tail -n 10
```

### 5. How to Interpret Output
- `OOM=true, Exit=137` → cgroup memory limit hit (memory leak or undersized limit).
- `OOM=false, Exit=137` after ~30s during stop → PID 1 ignored `SIGTERM` and was force-killed!
- `Exit=143` (`128 + 15`) → clean graceful shutdown triggered by `SIGTERM`.

### 6. Step-by-Step Diagnosis
1. Check `OOMKilled` boolean first — never assume every `137` is an OOM.
2. Check Dockerfile `ENTRYPOINT` / `CMD`: ensure **exec JSON array** form (`["uvicorn", ...]`), not shell form.
3. Verify memory footprint of runtime (`-XX:MaxRAMPercentage=70.0` for Java 21; leave headroom for metaspace & native buffers).

### 7. Immediate Mitigation
- Roll back recent memory-regressing image tag; increase memory limit temporarily **only** while capturing heap profile.

### 8. Permanent Resolution
- Use JSON exec form or `tini` as PID 1 so `SIGTERM` reaches the app cleanly.
- Implement graceful HTTP drain handlers + fix heap/leak bugs.

### 9. Preventive Controls & Alerts
- CI Dockerfile lint (`hadolint`) rejecting shell-form entrypoints in production images.
- Alert on `OOMKilled` events and rolling-deploy 5xx spikes.

### 10. Realistic Production Incident Scenario
Every Friday release of a FastAPI service spikes `502` errors for 30 seconds. `ExitCode=137` tricks the team into doubling container RAM — nothing improves. Inspecting `OOMKilled=false` reveals `CMD sh -c "uvicorn ..."`, causing `sh` to swallow `SIGTERM`. Switching to exec-form `CMD ["uvicorn", ...]` cuts shutdown errors to zero.

### 11. RCA & Interview Questions
- **Q1:** Explain the exact difference between Exit Code `137` (`OOM=true`), `137` (`OOM=false`), and `143`.
- **Q2:** Why should Dockerfiles use exec form instead of shell form?

---

## Failure 2: ImagePullBackOff, Registry Auth, Architecture Mismatch & Disk Fill

### 1. Symptoms & Business Impact
- Container refuses to start with `ImagePullBackOff`, `exec format error`, or `no space left on device` during `overlay2` layer extraction.
- **Business Impact:** Blocked autoscaling and broken rollouts across environments.

### 2. Possible Root Causes
- Missing/expired registry credentials (`docker login`, ACR pull RBAC, `imagePullSecrets`).
- Docker Hub unauthenticated rate limit (`429 Too Many Requests`).
- Apple Silicon (`linux/arm64`) image pushed to `linux/amd64` AKS/EKS nodes → `exec format error`.
- Unused dangling images and build caches filling `/var/lib/docker` or `/var/lib/containerd`.

### 3. How to Identify the Problem
Check exact pull error text and verify image manifest architecture with `docker buildx imagetools inspect`.

### 4. Commands & Tools to Investigate
```bash
docker system df -v
docker buildx imagetools inspect <REGISTRY>/<IMAGE>:<TAG>
docker manifest inspect <REGISTRY>/<IMAGE>:<TAG> | grep -E 'architecture|os'
# On containerd node
sudo du -xhd2 /var/lib/containerd | sort -hr | head -n 10
```

### 5. How to Interpret Output
- `no matching manifest for linux/amd64` → built on ARM laptop without `--platform linux/amd64`.
- `unauthorized: authentication required` → missing `AcrPull` role or expired registry token.
- `docker system df` showing 80%+ reclaimable images/build cache → node disk exhaustion.

### 6. Step-by-Step Diagnosis
1. Verify registry DNS + TCP 443 reachability.
2. Verify tag actually exists (never rely on `:latest`).
3. Verify CPU architecture matches target node pool.
4. Check node `/var/lib/containerd` free bytes and inodes.

### 7. Immediate Mitigation
- Mirror critical public images into private ACR/ECR/Artifact Registry.
- Reclaim unused image layers safely: `docker image prune -a --filter "until=168h"`.

### 8. Permanent Resolution
- Build **multi-arch images** (`linux/amd64,linux/arm64`) in CI using immutable SHA digests.
- Enforce **private registry only** policy via Kyverno/Gatekeeper.

### 9. Preventive Controls & Alerts
- Alert on node disk utilization > 75% and `kube_pod_container_status_waiting_reason{reason="ImagePullBackOff"} > 0`.

### 10. Realistic Production Incident Scenario
A hotfix is built locally on an M3 MacBook and pushed directly to ACR, bypassing CI. AKS nodes immediately fail with `exec /app/server: exec format error`. Permanent fix: block developer registry pushes and enforce signed multi-arch CI builds.

### 11. RCA & Interview Questions
- **Q1:** Why is `exec format error` common in mixed Mac/Linux engineering teams?
- **Q2:** How does copying `requirements.txt` before source code protect Docker build latency?

---

## Failure 3: Non-Root Permission Denied & Read-Only Root Filesystem Errors

### 1. Symptoms & Business Impact
- Hardened containers crash on startup with `PermissionError: [Errno 13] Permission denied: '/app/logs'` or `EROFS: read-only file system`.

### 2. Possible Root Causes
- Security policy enforced `runAsNonRoot: true` and `readOnlyRootFilesystem: true`, yet app still writes logs/temp files to `/`.

### 3. How to Identify the Problem
Check app startup traceback alongside container `USER` UID and volume mount paths.

### 4. Commands & Tools to Investigate
```bash
docker run --rm --read-only --user 10001:10001 <IMAGE>:<TAG>
docker exec -it <CONTAINER> id
ls -ld /tmp /app
```

### 5. How to Interpret Output
- `EROFS` → app attempted writing outside mounted writable paths (`/tmp`, `/var/cache`).
- `EACCES` → directory owned by `root:root` (`0755`) instead of app UID `10001`.

### 6. Step-by-Step Diagnosis
Run the image locally with `--read-only --user 10001:10001` before pushing to Kubernetes.

### 7. Immediate Mitigation
Mount an `emptyDir` volume to `/tmp` (size-limited) rather than disabling `readOnlyRootFilesystem`!

### 8. Permanent Resolution
Emit structured logs to **stdout/stderr** (never local disk) and `chown` writable cache dirs to non-root UID during build.

### 9. Preventive Controls & Alerts
Add CI smoke test running every built image with `--read-only` and non-root UID.

### 10. Realistic Production Incident Scenario
Rolling out Kyverno `require-ro-rootfs` breaks a legacy Nginx container trying to write PID/temp files to `/var/cache/nginx`. Mounting `emptyDir` on `/var/cache/nginx` and `/var/run` keeps security enforcement intact without downtime.

### 11. RCA & Interview Questions
- **Q1:** How do you run Nginx or FastAPI safely with `readOnlyRootFilesystem: true`?

---

## Practical Self-Check Exercise
1. Build a tiny Alpine image that ignores `SIGTERM`, stop it with `docker stop -t 5`, inspect `ExitCode` & `OOMKilled`, then fix it with `exec`.
2. Re-run with `--read-only --tmpfs /tmp` and verify zero write errors.

## Official References
- Docker Docs — Runtime Options & Exit Codes: https://docs.docker.com/engine/containers/run/
- containerd `crictl` Debugging Guide: https://kubernetes.io/docs/tasks/debug/debug-cluster/crictl/
- Dockerfile Best Practices: https://docs.docker.com/build/building/best-practices/
