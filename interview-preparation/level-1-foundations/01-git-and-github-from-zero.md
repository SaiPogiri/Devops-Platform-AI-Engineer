# Lesson 1.1 — Git & GitHub from Zero

> **Level 1 — Technical Foundations** · **Prerequisites:** Level 0 · **Estimated Time:** 15 minutes

## Learning Objectives
1. Explain **version control** and why emailing `final_v2_REAL.zip` fails in teams.
2. Understand **Repository, Commit, Branch, Pull Request (PR), Merge, and Conflict**.
3. Run your first end-to-end Git workflow confidently.

## 1. Simple Explanation & Analogy
**Git** is a time machine for code and configuration files. Every **commit** is a labeled save point with who changed what, when, and why. **GitHub** (or GitLab / Azure Repos) is the shared cloud home where teams store Git repositories, review changes, and trigger automation (**CI/CD**).

## 2. Core Workflow Diagram
```mermaid
flowchart LR
    WD[Working Directory<br/>Edit files] -->|git add| Stg[Staging Area<br/>Pick changes]
    Stg -->|git commit| Local[Local Repo<br/>History saved]
    Local -->|git push| Remote[GitHub Remote<br/>PR Review + CI]
    Remote -->|git pull| WD
```

## 3. Essential Commands with Expected Mental Model
```bash
# Check installed version and configure identity once
git --version
git config --global user.name "Your Name"
git config --global user.email "you@example.com"

# Start working on a project from GitHub
git clone https://github.com/<ORG>/<REPO>.git
cd <REPO>

# Create a safe feature branch (never edit main directly in teams!)
git checkout -b feat/add-healthcheck

# Inspect what changed, stage it, and save a snapshot
git status
git diff
git add app.py
git commit -m "feat: add /healthz endpoint"

# Upload branch to GitHub to open a Pull Request
git push -u origin feat/add-healthcheck
```

## 4. Security & Common Mistakes
- **NEVER commit secrets** (`.env`, API keys, cloud credentials, `.tfstate` files, private SSH keys) to Git! Once pushed, assume it is compromised and **rotate the key immediately**.
- **Merge Conflicts:** Happen when two people edit the exact same line differently. Read both blocks carefully (`<<<<<<<`, `=======`, `>>>>>>>`), keep the right code, remove the markers, then `git add` and `git commit`.
- **`git revert` vs `git reset --hard`:** On shared branches like `main`, use `git revert <commit>` (creates a safe undo commit). Never rewrite shared team history with `push --force`.

## 5. Interview Questions
1. **Q:** What is the difference between `git fetch` and `git pull`?
   - **A:** `git fetch` downloads new remote history safely without changing your working files; `git pull` runs `fetch` + `merge` (or `rebase`) into your current branch.
2. **Q:** Why do teams protect the `main` branch with Pull Requests?
   - **A:** Enforces peer code review, automated CI/security checks, and an audit trail before anything reaches production.

> **Next Recommended Lesson:** [`Lesson 1.2 — Networking: DNS, HTTP/HTTPS, TCP/IP & SSH`](./02-networking-dns-http-tcp-ssh.md)

## Official References
- Pro Git Book (Free Official): https://git-scm.com/book/en/v2
- GitHub Docs — Quickstart: https://docs.github.com/en/get-started
