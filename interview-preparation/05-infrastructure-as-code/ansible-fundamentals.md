# Ansible Fundamentals — Configuration Management & Idempotent Automation

> **Level 3 · Module 05.2** · Prerequisites: [`01-linux-and-os`](../01-linux-and-os/README.md), [`level-1-foundations`](../level-1-foundations/01-git-and-github-from-zero.md).
> **Focus:** Agentless Linux/Windows Day-2 OS configuration paired cleanly with Terraform infrastructure provisioning.

---

## 1. Where Ansible Fits (Terraform vs. Ansible)

| Concern | Terraform (Provisioning) | Ansible (Configuration Management) |
| :--- | :--- | :--- |
| **Primary job** | Create/destroy cloud infra (VNets, AKS, VMs, Key Vault, RDS) | Configure OS packages, users, firewall rules, services & legacy apps **inside** servers |
| **Agent required?** | No (calls cloud provider APIs) | No (**SSH** for Linux, **WinRM/SSH** for Windows) |
| **State tracking** | Explicit `terraform.tfstate` file | Stateless (queries live target hosts every run) |
| **Paradigm** | Declarative immutable lifecycle | Procedural + idempotent desired-state tasks |
| **Modern pairing** | Provision VM / Bastion / Runner with Terraform → configure OS hardening & agents with Ansible (or bake immutable Packer images!) |

> **Container Era Reality:** For AKS/Kubernetes microservices, prefer **immutable Docker images + Helm/Argo CD** over SSHing into containers with Ansible. Use Ansible for VM fleets, jump/bastion hosts, on-prem WebSphere/Tomcat/Windows servers, database hosts, and OS patching compliance!

---

## 2. Core Building Blocks

- **Inventory (`inventory.ini` / `inventory.yml`):** Lists managed hosts grouped by role/env (`web`, `db`, `windows`, dynamic cloud plugins for Azure/AWS).
- **Playbook (`site.yml`):** Ordered YAML list mapping host groups (`hosts`) to tasks (`tasks`) and reusable **Roles**.
- **Modules:** Built-in idempotent actions (`ansible.builtin.apt`, `dnf`, `service`, `template`, `copy`, `ansible.windows.win_service`, `win_feature`).
- **Handlers:** Triggered *only* when a task changes state (e.g., `notify: Restart nginx` runs once at end of play).
- **Variables & Vault:** Keep env vars in `group_vars/` / `host_vars/`; encrypt secrets with `ansible-vault` (or pull at runtime from Azure Key Vault / AWS Secrets Manager).
- **Idempotency:** Running the same playbook 5 times produces the exact same end state with `changed=0` on runs 2–5.

---

## 3. Complete Hardened Playbook Example (Linux Nginx + Handler)

```yaml
# inventory.yml
all:
  children:
    webservers:
      hosts:
        web01.internal:
          ansible_user: opsadmin
        web02.internal:
          ansible_user: opsadmin
```

```yaml
# harden-nginx.yml
- name: Install and harden Nginx on Ubuntu servers
  hosts: webservers
  become: true
  vars:
    app_port: 8080
  tasks:
    - name: Ensure nginx package is installed
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true
        cache_valid_time: 3600

    - name: Deploy hardened nginx site config
      ansible.builtin.template:
        src: templates/app.conf.j2
        dest: /etc/nginx/sites-available/app.conf
        owner: root
        group: root
        mode: "0644"
        validate: "nginx -t -c %s"
      notify: Reload nginx

    - name: Enable and start nginx service
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true

  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded
```

### Safe Execution Workflow (Always Check First!)
```bash
# 1. Lint playbook for deprecated syntax & security issues
ansible-lint harden-nginx.yml

# 2. Validate YAML syntax
ansible-playbook -i inventory.yml harden-nginx.yml --syntax-check

# 3. Dry-run with line-by-line diff (zero live changes!)
ansible-playbook -i inventory.yml harden-nginx.yml --check --diff

# 4. Run real apply, limiting blast radius to 1 host first
ansible-playbook -i inventory.yml harden-nginx.yml --limit web01.internal

# 5. Re-run to verify idempotency (expect changed=0)
ansible-playbook -i inventory.yml harden-nginx.yml --limit web01.internal
```

---

## 4. Troubleshooting Common Ansible Failures

| Error | Root Cause | Fix |
| :--- | :--- | :--- |
| `UNREACHABLE! Permission denied (publickey)` | Wrong SSH key, user, or host firewall | Test `ssh -i ~/.ssh/key user@host` first; add `-vvv` to Ansible |
| `MODULE FAILURE / python3 not found` | Minimal Ubuntu/RHEL host lacks Python interpreter | Install `python3` via `raw` bootstrap or set `ansible_python_interpreter` |
| Task shows `changed` every single run | Using `shell`/`command` without `creates:` or `changed_when:` | Replace with native idempotent module or add `changed_when: false` for read-only commands |
| `winrm` timeout on Windows hosts | Port `5986` HTTPS blocked or WinRM disabled | Enable WinRM/OpenSSH via startup script & verify NSG rule |
| Partial outage across all web servers | No `serial:` rolling batch limit | Add `serial: 1` (or `serial: "25%"`) + `max_fail_percentage: 0` |

---

## 5. Common Mistakes
1. Using `ansible.builtin.shell` for tasks that have native idempotent modules (`copy`, `lineinfile`, `package`).
2. Committing unencrypted passwords into `group_vars/prod.yml` instead of `ansible-vault` or dynamic vault lookup.
3. Skipping `--check --diff` and `--limit` before running across 50 production VMs.
4. Forgetting `ansible.builtin.template` `validate:` checks (pushing broken `nginx.conf` reloads that drop traffic!).

---

## 6. Practical Self-Check Exercises
1. **Exercise 1:** Convert a raw bash task (`shell: "mkdir -p /opt/app && chown app:app /opt/app"`) into an idempotent `ansible.builtin.file` task.
2. **Exercise 2:** Add `serial: 1` and a `wait_for` port `8080` post-check to `harden-nginx.yml` so Ansible stops immediately if Host 1 fails health verification.
3. **Exercise 3:** Answer out loud: *Why should you avoid installing Ansible inside your AKS container runtime, yet still keep Ansible in an enterprise DevOps toolkit?*

## 7. Official References
- Ansible Official Documentation: https://docs.ansible.com/ansible/latest/
- Ansible Best Practices & Roles: https://docs.ansible.com/ansible/latest/tips_tricks/ansible_tips_tricks.html
- Ansible Windows Management Guide: https://docs.ansible.com/ansible/latest/os_guide/intro_windows.html
- `ansible-lint` Documentation: https://ansible.readthedocs.io/projects/lint/
