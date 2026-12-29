# Interview Preparation Strategy

## 1. The 5-Layer Answer Framework (Senior Signal)

Avoid reciting Wikipedia definitions. Structure every spoken answer like an engineer who owns production:

1. **Direct headline (15 seconds):** Plain-English answer to the exact question.
2. **How it works (30–45 seconds):** Key components, data path, or mechanism.
3. **Production reality / trade-off (30 seconds):** Where it breaks, cost/complexity cost, or security angle.
4. **Experience anchor (optional, truthful):** Tie to Wipro (commercial) or clearly label as a side prototype (`Spotin` / `Vochr` / `AquaV`) or lab.
5. **Offer the next branch:** *"Happy to go deeper into the Terraform layout, the network path, or how we handled rollback."*

---

## 2. Answering Honesty & Ownership Questions

- **Never bluff metrics or incidents.** Saying *"I don't recall the exact millisecond delta offhand, but here is how we measured it in Application Insights and validated improvement"* earns **more** trust than inventing "47% faster."
- **Separate AI-assisted prototypes cleanly:**
  > *"For Spotin, Vochr, and AquaV, I used AI tools to generate the application code. My engineering focus was defining the problem, architecture boundaries, free-tier hosting, GitHub Actions CI/CD, security headers/RLS basics, and testing on physical Android devices."*
  Many hiring managers **like** this honesty—it demonstrates AI fluency, taste, and operational ownership without overclaiming hand-coded frontend/mobile mastery.

---

## 3. Handling Live Troubleshooting Rounds

Follow this repeatable verbal cadence:
1. **Clarify blast radius & change window:** Single pod vs namespace vs cluster vs region? Did a deployment, cert rotation, or policy push just happen?
2. **Read the signal first:** Events, HTTP status codes, logs, metrics (golden signals) before restarting anything.
3. **Form a hypothesis → test → narrow:** *"502 on App Gateway usually means backend health probe failure or connection reset on the upstream pod—I'll check backend health first, then Ingress logs, then pod readiness."*
4. **Mitigate safely vs root cause:** Roll back or shift traffic first to restore user impact; preserve evidence (logs, describe output, heap dump) for RCA.
5. **Close with prevention:** Alert tuning, readiness probe fix, policy gate, or runbook update.

---

## 4. Surviving System Design & Trade-Off Rounds

Always reserve **20% of the time for failure modes and trade-offs**:
- Why Azure CNI Overlay instead of flat Azure CNI? *(IP exhaustion vs pod-direct VNet routing)*
- Why Argo CD pull-based instead of Jenkins `kubectl apply`? *(Drift detection, auditability, no cluster-admin secrets in CI)*
- Why KRaft instead of ZooKeeper in Kafka? *(Operational simplicity, faster controller failover, ZooKeeper removal path)*
- Why RHBK 26 (Quarkus) instead of Keycloak v14 (WildFly)? *(Security patches, startup/memory footprint, modern support)*
- Why managed Azure Cache for Redis instead of self-hosted Redis? *(HA, patching, SLA vs cost & config flexibility)*

---

## 5. Behavioral & Leadership Stories (Leading 4 Engineers)

Prepare **4–5 crisp STAR stories** rooted in real work (confirm details before interviews):
1. Leading a **risky migration** (e.g., Keycloak v14 → RHBK 26, Kafka KRaft, or Java 8 → 21) with zero/minimal downtime.
2. Driving **security gate adoption** (SonarQube/Fortify/Black Duck or removing plaintext K8s secrets) without blocking developers unfairly.
3. **Coaching or unblocking** an engineer among the 4-person team during a tough sprint or release.
4. **Pushing back with data** on a rushed release, vendor request, or stakeholder shortcut in a HIPAA-regulated setting.
5. **Handling a production incident** calmly, coordinating stakeholders, and driving blameless follow-up actions.
