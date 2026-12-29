# Lesson 1.2 — Networking Essentials: DNS, TCP/IP, HTTP/HTTPS & SSH

> **Level 1 — Technical Foundations** · **Prerequisites:** Level 0.2 · **Estimated Time:** 18 minutes

## Learning Objectives
1. Explain **DNS**, **CIDR / subnets**, **TCP 3-way handshake**, **TLS/HTTPS**, and **SSH**.
2. Read common HTTP status codes (`200`, `301`, `400`, `401`, `403`, `404`, `429`, `500`, `502`, `503`, `504`).
3. Run practical diagnostic commands (`dig`, `curl`, `ss`, `ssh`).

## 1. The Five Building Blocks
- **DNS (Domain Name System):** The internet's phonebook converting `api.example.com` into an IP address like `20.10.5.12`.
- **TCP vs UDP:** **TCP** guarantees ordered, reliable delivery (web pages, APIs, SSH, databases) using a 3-way handshake (`SYN → SYN-ACK → ACK`). **UDP** skips acknowledgments for raw speed (DNS lookups, video calls, streaming).
- **HTTP vs HTTPS:** HTTP sends text over port `80` in plain sight. **HTTPS** wraps HTTP inside **TLS encryption** on port `443` so nobody on Wi-Fi or the internet can read or tamper with data.
- **CIDR Notation (e.g., `10.40.0.0/16`):** Defines IP address ranges for cloud VNets/VPCs. Larger slash number = smaller subnet (`/24` ≈ 256 total IPs; `/16` = 65,536 total IPs).
- **SSH (Secure Shell):** Encrypted remote command-line login on port `22`, ideally using **SSH keys** instead of passwords.

## 2. HTTP Status Codes Every Engineer Memorizes
| Code | Meaning | Typical Real-World Cause |
| :--- | :--- | :--- |
| `200 / 201` | OK / Created | Request succeeded |
| `301 / 302` | Redirect | Moved URL (e.g., HTTP → HTTPS) |
| `400` | Bad Request | Malformed JSON or missing required field |
| `401` | Unauthorized | Missing, invalid, or expired login token (**who are you?**) |
| `403` | Forbidden | Logged in, but no permission (**not allowed!**) |
| `404` | Not Found | Wrong route or deleted resource |
| `429` | Too Many Requests | Rate limit / LLM TPM quota exceeded |
| `500` | Internal Server Error | App crashed / unhandled exception |
| `502` | Bad Gateway | Proxy/Ingress got invalid response from backend pod |
| `503` | Service Unavailable | Backend overloaded, starting up, or zero healthy pods |
| `504` | Gateway Timeout | Backend took too long to answer |

## 3. Hands-On Diagnostic Commands
```bash
# 1. Check DNS resolution
dig api.github.com +short

# 2. Inspect HTTPS headers, TLS handshake, and timing
curl -vI https://github.com

# 3. Check local listening TCP/UDP ports (replaces deprecated netstat)
ss -tulnp

# 4. Connect securely to a Linux server using an SSH key
ssh -i ~/.ssh/id_ed25519 ubuntu@<SERVER_IP>
```

## 4. Production Troubleshooting Habit
When an app "can't connect," check in exact layer order:
1. **DNS:** Does the hostname resolve?
2. **Firewall / NSG / NetworkPolicy:** Is the port allowed?
3. **Listening Process:** Is the server app actually listening on `0.0.0.0:<port>` (not just `127.0.0.1`)?
4. **TLS Certificate:** Is the cert valid and unexpired?
5. **Application / Auth:** HTTP `401`/`403`/`500`?

> **Next Recommended Lesson:** [`Lesson 1.3 — Data Formats & Queries: JSON, YAML & SQL`](./03-json-yaml-sql-basics.md)

## Official References
- MDN HTTP Status Codes: https://developer.mozilla.org/en-US/docs/Web/HTTP/Status
- Cloudflare Learning — What is DNS?: https://www.cloudflare.com/learning/dns/what-is-dns/
