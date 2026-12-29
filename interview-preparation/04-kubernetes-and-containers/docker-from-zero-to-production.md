# Docker from Zero to Production (Complete 21-Point Guide)

> **Level 2–3 — DevOps & Containerization** · **Prerequisites:** Level 0 & Level 1 · **Estimated Time:** 36 minutes

## Learning Objectives
1. Explain the difference between **VMs and Containers** and how **namespaces, cgroups, and OverlayFS** work together.
2. Write **secure, small, fast-building multi-stage Dockerfiles** running as **non-root** with clean layer caching.
3. Manage **persistent volumes, bridge networks, Docker Compose stacks, and graceful PID 1 shutdown (`SIGTERM`)**.
4. Debug immediate container exits, permission errors, slow builds, and disk-space exhaustion confidently.

## 1–3. The Problem Before Docker: "It Works on My Machine!"
An **application** (e.g., Python FastAPI or Java Spring Boot) needs exact **dependencies**: language runtime version, system libraries, fonts, environment variables, and config files. Before containers, developers used Python 3.12 on macOS while servers ran Python 3.9 on Linux — causing broken deployments.

## 4–6. Virtual Machines vs. Containerization vs. Docker
| Feature | Virtual Machine (VM) | Container (Docker) |
| :--- | :--- | :--- |
| **Isolation** | Full separate Guest OS + Kernel | Shares Host Linux Kernel using **namespaces** & **cgroups** |
| **Size** | Gigabytes (GB) | Megabytes (MB) |
| **Startup Time** | Minutes | Milliseconds to seconds |
| **Best For** | Strict OS isolation, mixed OS (Linux + Windows) | Fast, portable microservices & CI/CD |

**Docker** is the platform that made building, packaging, sharing, and running **containers** effortless.

## 7–9. Internal Architecture & Why Companies Use Docker
```mermaid
flowchart LR
    CLI[docker CLI<br/>build / run / push] --> Daemon[dockerd Daemon<br/>REST API]
    Daemon --> Ctd[containerd<br/>Lifecycle Manager]
    Ctd --> Runc[runc OCI Runtime<br/>Linux Namespaces + cgroups]
    Daemon <--> Reg[(Container Registry<br/>ACR / Docker Hub / GHCR)]
```
- **Namespaces** isolate what a process can *see* (PIDs, network, filesystem, hostname).
- **cgroups (control groups)** limit what a process can *use* (CPU, RAM, disk I/O).
- **OverlayFS** stacks immutable image layers under one thin ephemeral writable container layer.

## 10–12. Images, Containers, Dockerfiles, Layers & Caching
- **Image:** Read-only blueprint built in stacked layers (like a cake).
- **Container:** A live running instance of an image with one thin writable top layer.
- **Layer Caching:** Place infrequently changing steps (like installing packages) **before** frequently changing steps (`COPY . .`) so rebuilds take seconds instead of minutes!
- **`.dockerignore`:** Exclude `.git/`, `node_modules/`, `.venv/`, `.env`, and secrets so they neither bust cache nor leak into image layers!

## 13–14. Volumes & Networks
- **Volumes:** Persist data outside the container's ephemeral filesystem (`-v app-data:/data`). When a container is deleted, the volume survives.
- **Networks:** Bridge networks allow containers to talk by service name (`http://redis:6379`) using built-in DNS without exposing ports to the public internet.

## 15–17. Production Multi-Stage `Dockerfile` (Security-Hardened!)
```dockerfile
# Stage 1: Build dependencies in a builder image
FROM python:3.12-slim AS builder
WORKDIR /wheels
COPY requirements.txt .
RUN pip wheel --no-cache-dir --wheel-dir /wheels -r requirements.txt

# Stage 2: Minimal, non-root runtime image (no compilers or pip cache!)
FROM python:3.12-slim AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1

RUN groupadd -g 10001 appgroup && useradd -u 10001 -g appgroup -s /sbin/nologin appuser
WORKDIR /app

COPY --from=builder /wheels /wheels
RUN pip install --no-cache-dir /wheels/* && rm -rf /wheels

COPY --chown=appuser:appgroup app/ ./app/
USER 10001:10001
EXPOSE 8080
# Exec form ["..."] ensures uvicorn is PID 1 and receives SIGTERM cleanly!
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080"]
```

> **Exec Form vs Shell Form Trap:** Using `CMD uvicorn ...` (shell form) wraps your app inside `/bin/sh -c`, which **swallows `SIGTERM`** during Kubernetes rolling updates and causes a 30-second hang followed by a harsh `SIGKILL` (`137`). Always use JSON **exec form** `CMD ["uvicorn", ...]`.

## 18. Essential Commands & Docker Compose
```bash
# Build, run, inspect logs, exec inside, and clean up
docker build -t my-api:1.0 .
docker run -d --name my-api -p 8080:8080 my-api:1.0
docker logs -f my-api
docker exec -it my-api sh
docker rm -f my-api

# Inspect image layer sizes & history
docker history my-api:1.0
docker inspect --format='{{json .State}}' my-api

# Multi-container local dev stack
docker compose up -d --build
docker compose down -v   # Careful: -v deletes named volumes!

# Build multi-arch (amd64 + arm64) & scan with Trivy
docker buildx build --platform linux/amd64,linux/arm64 -t my-api:1.0 .
trivy image --severity HIGH,CRITICAL my-api:1.0
```

## 19. Troubleshooting Checklist & Common Mistakes

| Symptom | Likely Root Cause | Fix |
| :--- | :--- | :--- |
| Container exits immediately (`Exited (0)` or `(1)`) | Process exited or ran in background instead of foreground PID 1 | Check `docker logs <name>`; run main server in foreground. |
| Can't reach app from browser | Bound to `127.0.0.1` instead of `0.0.0.0`, or `-p host:container` mismatch | Bind server to `0.0.0.0` and verify `-p` mapping matches listening port. |
| Secret deleted in later `RUN rm secret.txt` still leaks | Earlier Docker layer remains immutable inside the image history! | Never `COPY` secrets in the first place — use BuildKit `--mount=type=secret` or runtime Key Vault / CSI. |
| Slow 30s pod termination on deploy | Shell-form `CMD` swallows `SIGTERM` | Switch to JSON exec form (`CMD ["..."]`) or use `tini` / `--init`. |
| Disk full from old builds | Dangling images & BuildKit cache piling up | Run `docker system df` and safely prune with `docker system prune`. |

## 20–21. Security, Production & Interview Questions
- **Security rules:** Never run as `root`, never bake secrets into `ENV`/`COPY` (use Key Vault / runtime secrets), pin image digests or versions (never `:latest` in Prod), scan with **Trivy** and generate SBOMs.
- **Q:** What happens if you run `COPY . .` before `RUN pip install -r requirements.txt`?
  - **A:** Any 1-line edit in source code busts Docker's layer cache and forces a full slow dependency reinstall on every build.
- **Q:** What Linux features power containers?
  - **A:** Namespaces (isolation), cgroups (resource limits), and OverlayFS (layered filesystem).

## Practical Self-Check Exercises
1. **Cache Bug Hunt:** Reorder a broken Dockerfile (`FROM node:22` → `COPY . .` → `RUN npm ci`) and explain how much CI time is saved on a typical 1-line controller edit.
2. **Secret Leak Drill:** Why does adding `RUN rm -f .env` on the *next* line of a Dockerfile NOT remove the secret from a pushed image?
3. **Read-Only Root FS Test:** Run your container with `--read-only --tmpfs /tmp` and observe which directories fail to write (logs, cache, PID files) — great preparation for Kubernetes `restricted` PSS!
4. **Distroless vs Slim Trade-Off:** Explain why **distroless/scratch** images shrink CVE counts dramatically — and what debugging adjustment you make (`kubectl debug` ephemeral containers instead of `docker exec sh`).

> **Next Recommended Lesson:** [`Kubernetes & AKS Production Manifests`](./README.md) · [`DevSecOps Supply Chain Security`](../08-devsecops-and-security/README.md)

## Official References
- Docker Official Get Started Guide: https://docs.docker.com/get-started/
- Dockerfile Best Practices: https://docs.docker.com/build/building/best-practices/
- Docker Multi-Stage Builds: https://docs.docker.com/build/building/multi-stage/
- Docker BuildKit Secrets: https://docs.docker.com/build/building/secrets/
