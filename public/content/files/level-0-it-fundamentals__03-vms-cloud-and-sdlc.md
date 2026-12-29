# Lesson 0.3 — Data Centers, Virtual Machines, Cloud Computing & SDLC

> **Level 0 — Computer & IT Fundamentals** · **Prerequisites:** Lesson 0.2 · **Estimated Time:** 14 minutes

## Learning Objectives
1. Explain **Virtual Machines (VMs)** and why companies moved from physical servers to VMs and then to the **Cloud**.
2. Distinguish **IaaS, PaaS, and SaaS** with everyday examples.
3. Understand **Dev, QA, UAT, and Production** environments inside the **Software Development Lifecycle (SDLC)**.

## 1. Why Did Cloud Computing Happen?
Buying physical servers for a data center took **months**, cost millions upfront, and left expensive hardware sitting idle at night.
1. **Virtualization (VMs):** Software called a **Hypervisor** slices one giant physical server into multiple isolated "virtual computers" — each with its own OS, CPU, and RAM.
2. **Cloud Computing (Azure, AWS, GCP):** Huge providers run global data centers and rent you VMs, databases, storage, and AI models **on demand by the second/hour** over the internet.

```mermaid
flowchart LR
    Phys[Physical Server<br/>1990s–2000s<br/>Months to buy] --> VM[Virtual Machines<br/>Hypervisor slices CPU/RAM]
    VM --> Cloud[Public Cloud<br/>Pay-as-you-go APIs<br/>Minutes to create]
    Cloud --> Cont[Containers & Kubernetes<br/>Lightweight, portable, auto-scaled]
```

## 2. IaaS vs PaaS vs SaaS
| Model | Analogy | Who Manages Servers & OS? | Examples |
| :--- | :--- | :--- | :--- |
| **IaaS** (Infrastructure as a Service) | Renting an empty kitchen | You patch the OS, runtime & app | Azure VMs, AWS EC2, GCE |
| **PaaS** (Platform as a Service) | Renting a managed kitchen | Cloud patches OS; you deploy code | Azure App Service, Azure SQL, AKS (managed control plane) |
| **SaaS** (Software as a Service) | Ordering from a restaurant | Vendor runs everything; you just use it | Gmail, Microsoft 365, GitHub |

## 3. Software Development Lifecycle (SDLC) & Environments
You **never** test a brand-new code change directly on real customers or hospital patients! Companies run separate **environments**:
- **Dev (Development):** Developers build and experiment freely.
- **QA / Test:** Automated tests and QA engineers hunt for bugs.
- **UAT / Staging:** Mirror of Production where business stakeholders approve releases.
- **Prod (Production):** Real users, real revenue, strict security, monitoring, and backups.

## 4. Production Perspective & Common Mistakes
- **Cloud Myth:** "The cloud is always cheaper." Actually, leaving idle VMs or GPU clusters running 24/7 costs far more than planned capacity (**FinOps** solves this!).
- **Environment Drift:** When someone manually clicks a setting in Prod without updating Dev/QA, releases break unpredictably (**Infrastructure as Code / Terraform** fixes this!).

## 5. Self-Assessment Check
1. What is the difference between a physical server and a virtual machine?
2. Give one real-world example each of IaaS, PaaS, and SaaS.
3. Why should developers not have direct admin write access to Production?

> **Next Recommended Lesson:** [`Level 1 — Git & GitHub from Zero`](../level-1-foundations/01-git-and-github-from-zero.md)

## Official References
- Microsoft Azure — What is Cloud Computing?: https://azure.microsoft.com/en-us/resources/cloud-computing-dictionary/what-is-cloud-computing
- NIST Definition of Cloud Computing: https://csrc.nist.gov/pubs/sp/800/145/final
