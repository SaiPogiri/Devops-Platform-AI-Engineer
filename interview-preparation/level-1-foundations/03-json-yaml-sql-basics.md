# Lesson 1.3 — JSON, YAML & SQL Basics for DevOps

> **Level 1 — Technical Foundations** · **Prerequisites:** Level 0 · **Estimated Time:** 12 minutes

## Learning Objectives
1. Read and write valid **JSON** (used by APIs, cloud IAM policies, REST responses).
2. Read and write valid **YAML** (used by Kubernetes, GitHub Actions, Argo CD, Docker Compose).
3. Run basic **SQL** queries (`SELECT`, `WHERE`, `JOIN`, `GROUP BY`) safely.

## 1. JSON (JavaScript Object Notation)
Strict format using curly braces `{}`, double quotes `""`, and commas. No trailing commas or comments!
```json
{
  "service": "orders-api",
  "replicas": 3,
  "httpsOnly": true,
  "tags": ["prod", "hipaa"]
}
```
Inspect JSON fast from the CLI using **`jq`**:
```bash
echo '{"service":"orders-api","replicas":3}' | jq '.replicas'
# Expected output: 3
```

## 2. YAML (YAML Ain't Markup Language)
Human-friendly config format where **indentation matters (always spaces, never tabs!)**.
```yaml
service: orders-api
replicas: 3
httpsOnly: true
tags:
  - prod
  - hipaa
```
**Top Beginner YAML Mistakes:**
- Pressing `Tab` instead of 2 spaces.
- Leaving `on`, `off`, `yes`, or `no` unquoted (older YAML parsers treat them as booleans `true`/`false`!).
- Misaligning `-` list items inside Kubernetes manifests.

## 3. SQL (Structured Query Language)
Used to ask questions of relational databases like PostgreSQL, MySQL, and Azure SQL:
```sql
-- Read active production services sorted by memory limit
SELECT name, team, memory_mb
FROM services
WHERE environment = 'prod' AND is_active = TRUE
ORDER BY memory_mb DESC
LIMIT 10;

-- Count services owned by each team
SELECT team, COUNT(*) AS service_count
FROM services
GROUP BY team;
```
**Security Rule:** In application code, **always use parameterized queries** — never glue user input directly into SQL strings (prevents **SQL Injection**!).

## 4. Self-Assessment Check
1. Why does YAML fail when you mix tabs and spaces?
2. Which CLI tool extracts a nested field from JSON output returned by `kubectl` or `az`?
3. Why must apps never build SQL queries using raw string concatenation?

> **Next Recommended Lesson:** [`Level 2 — Docker from Zero to Production`](../04-kubernetes-and-containers/docker-from-zero-to-production.md)

## Official References
- YAML Specification: https://yaml.org/spec/
- PostgreSQL Official Tutorial: https://www.postgresql.org/docs/current/tutorial.html
