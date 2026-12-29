# Lesson 0.1 — Computers, Hardware, Operating Systems & Applications

> **Level 0 — Computer & IT Fundamentals** · **Prerequisites:** None (start here with zero technical background) · **Estimated Time:** 12 minutes

## Learning Objectives
By the end of this lesson, you will be able to explain:
1. The difference between **hardware** and **software**.
2. What an **operating system (OS)** actually does.
3. What an **application** and a **process** are.
4. Why IT, DevOps, and Cloud engineers care about CPU, RAM, disk, and operating systems.

## 1. Simple Introduction (Plain English)
A computer is a machine that stores information and follows step-by-step instructions extremely fast. Everything you use online — banking apps, hospital portals, Netflix, WhatsApp — runs on computers.

## 2. Real-World Analogy: The Restaurant Kitchen
| Restaurant Role | Computer Part | What It Does |
| :--- | :--- | :--- |
| **Chef** | **CPU** (Central Processing Unit) | Executes instructions and performs calculations |
| **Kitchen Counter** | **RAM** (Memory) | Fast temporary workspace holding what is actively being used right now |
| **Pantry / Freezer** | **Disk / SSD** (Storage) | Long-term storage that stays saved even when the power turns off |
| **Kitchen Manager** | **Operating System (OS)** | Shares chefs, counters, and storage fairly across multiple orders |
| **Recipe / Dish** | **Application / Software** | The actual program solving a user's problem |

If a kitchen runs out of counter space (**RAM full**), the chef slows down or crashes (**Out Of Memory / OOM**). If the pantry is full (**Disk full**), no new orders or logs can be saved.

## 3. Technical Explanation: How Layers Stack
```mermaid
flowchart TB
    User[You / End User] --> App[Applications: Chrome, Python, Java API, Database]
    App --> OS[Operating System: Linux, Windows, macOS]
    OS --> Kernel[Kernel: Manages CPU, RAM, Disk, Network]
    Kernel --> HW[Hardware: CPU, RAM, SSD, Network Card]
```
- **Kernel:** The core traffic controller inside the OS. Applications never talk directly to hardware; they ask the kernel using **system calls**.
- **Process:** A running copy of a program. One app can spawn multiple processes or threads to handle many users at once.
- **Files & Permissions:** Every OS organizes data into files and folders and decides *who* can read, write, or execute them — a foundation of cybersecurity.

## 4. What IT & DevOps Engineers Actually Do
Companies rely on applications running reliably 24/7.
- **Software Developers** write the application code (the recipe).
- **IT / Operations / SysAdmins** keep the computers, operating systems, and networks healthy.
- **DevOps / Cloud / Platform Engineers** automate building, testing, securing, deploying, and monitoring those applications across hundreds or thousands of computers.

## 5. Common Beginner Mistakes
- Confusing **RAM** (temporary, cleared on reboot) with **Disk** (permanent storage).
- Thinking "the app is slow" always means bad code — often it is CPU throttling, full RAM, or slow disk I/O.

## 6. Self-Assessment Check
1. If you unplug a server, which data is lost immediately: files on an SSD or variables inside RAM?
2. Which layer prevents two running apps from overwriting each other's memory?
3. Why does a Kubernetes engineer still need to understand CPU, RAM, and disk?

> **Next Recommended Lesson:** [`Lesson 0.2 — Servers, Internet, APIs & Databases`](./02-servers-internet-apis-databases.md)

## Official References
- MDN Web Docs — How the Web Works: https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works
- Linux Documentation (`man7`): https://man7.org/linux/man-pages/
