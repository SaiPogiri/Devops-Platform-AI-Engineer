# Lesson 0.2 — Servers, Client-Server Communication, APIs & Databases

> **Level 0 — Computer & IT Fundamentals** · **Prerequisites:** Lesson 0.1 · **Estimated Time:** 14 minutes

## Learning Objectives
1. Understand what a **server** really is (it's just a computer!).
2. Trace what happens when you click a button on a website (**Client → Server → API → Database**).
3. Explain **APIs** and **databases** without jargon.

## 1. What Is a Server?
A **server** is simply a computer (usually without a monitor, sitting inside a cooled room called a **data center**) designed to stay turned on 24/7 and respond to requests from other computers (**clients** like your phone or laptop).

## 2. Real-World Analogy: Ordering Food
- **Client (Customer):** Your browser or mobile app asking for information.
- **API (Waiter):** The structured menu and messenger that takes your request to the kitchen and brings back the exact response.
- **Server / Backend (Kitchen):** Checks rules (are you logged in?), calculates totals, and coordinates work.
- **Database (Filing Cabinet / Pantry Ledger):** Stores permanent records — user accounts, orders, medical claims, coupons — so nothing disappears when the app restarts.

## 3. Step-by-Step Request Flow
```mermaid
sequenceDiagram
    participant C as Client (Browser / Phone)
    participant DNS as DNS Phonebook
    participant S as Web / API Server
    participant DB as Database

    C->>DNS: What is the IP address of example.com?
    DNS-->>C: 93.184.216.34
    C->>S: HTTPS GET /api/orders (with login token)
    S->>DB: SELECT * FROM orders WHERE user_id = 42
    DB-->>S: Order rows
    S-->>C: 200 OK + JSON response
```

## 4. What Happens in Real Companies?
Real platforms never put everything on **one** server. If that single server fails, the entire hospital or shopping site goes offline. Instead, companies run:
- A **Load Balancer** at the front door spreading traffic across multiple identical servers.
- **Frontend** (UI the user sees), **Backend APIs** (business rules), and **Databases** (managed, backed-up storage) on separate layers.
- **Caches** (like **Redis**) to store frequently asked answers in ultra-fast RAM so databases stay healthy.

## 5. Beginner Terminology Glossary
- **IP Address:** A numeric street address identifying a computer on a network (e.g., `10.0.1.25`).
- **Port:** A specific door number on a computer (`80` for HTTP, `443` for HTTPS, `22` for SSH).
- **API (Application Programming Interface):** A contract describing how two programs talk to each other.
- **Database:** Structured software (PostgreSQL, SQL Server, MongoDB, Redis) for storing and querying data safely.

## 6. Self-Assessment Check
1. If a website shows a login screen fine but fails to load your past orders, which layer would you check first?
2. Why do companies place a load balancer in front of multiple API servers?
3. What is the difference between an IP address and a port?

> **Next Recommended Lesson:** [`Lesson 0.3 — Data Centers, Virtual Machines, Cloud & SDLC`](./03-vms-cloud-and-sdlc.md)

## Official References
- MDN — What is a Web Server?: https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_web_server
- MDN — Overview of HTTP: https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview
