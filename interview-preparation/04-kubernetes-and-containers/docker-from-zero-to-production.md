# Docker from Zero to Production (Complete 21-Point Guide)

> **Level 2–3 — DevOps & Containerization** · **Prerequisites:** Level 0 & Level 1 · **Estimated Time:** 28 minutes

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

## 10–12. Images, Containers, Dockerfiles, Layers & Caching
- **Image:** Read-only blueprint built in stacked layers (like a cake).
- **Container:** A live running instance of an image with one thin writable top layer.
- **Layer Caching:** Place infrequently changing steps (like installing packages) **before** frequently changing steps (`COPY . .`) so rebuilds take seconds instead of minutes!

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
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080"]
```

## 18. Essential Commands & Docker Compose
```bash
# Build, run, inspect logs, exec inside, and clean up
docker build -t my-api:1.0 .
docker run -d --name my-api -p 8080:8080 my-api:1.0
docker logs -f my-api
docker exec -it my-api sh
docker rm -f my-api

# Multi-container local dev stack
docker compose up -d --build
docker compose down -v   # Careful: -v deletes named volumes!
```

## 19. Troubleshooting Checklist
- **Container exits immediately (`Exited (0)` or `(1)`):** Check `docker logs <name>`. Containers stay alive only while PID 1 runs in the foreground.
- **Can't reach app from browser:** Confirm app binds to `0.0.0.0` (not `127.0.0.1`) and `-p host:container` matches `EXPOSE`.
- **Disk full from old builds:** Run `docker system df` and safely prune unused cache with `docker system prune`.

## 20–21. Security, Production & Interview Questions
- **Security rules:** Never run as `root`, never bake secrets into `ENV`/`COPY` (use Key Vault / runtime secrets), pin image digests or versions (never `:latest` in Prod), scan with **Trivy** and generate SBOMs.
- **Q:** What happens if you run `COPY . .` before `RUN pip install -r requirements.txt`?
  - **A:** Any 1-line edit in source code busts Docker's layer cache and forces a full slow dependency reinstall on every build.
- **Q:** What Linux features power containers?
  - **A:** Namespaces (isolation), cgroups (resource limits), and OverlayFS (layered filesystem).

> **Next Recommended Lesson:** [`Kubernetes & AKS Production Manifests`](./README.md) · [`DevSecOps Supply Chain Security`](../08-devsecops-and-security/README.md)

## Official References
- Docker Official Get Started Guide: https://docs.docker.com/get-started/
- Dockerfile Best Practices: https://docs.docker.com/build/building/best-practices/
