# Ansible Fundamentals (Configuration Management vs. Terraform)

> **Level 3 · Prerequisites:** Level 1 SSH & YAML · **Estimated Time:** 14 minutes

## 1. Terraform vs. Ansible (Classic Interview Question)
- **Terraform (Provisioning / Immutable IaC):** Creates and destroys **cloud infrastructure** (VNets, AKS, Key Vault, VMs) using state files.
- **Ansible (Configuration Management):** Agentless over **SSH / WinRM**; installs packages, configures OS services, patches legacy Linux/Windows servers, and runs day-2 operational playbooks **idempotently**.

## 2. Minimal Idempotent Playbook Example
```yaml
---
- name: Harden Ubuntu web servers
  hosts: web_servers
  become: true
  tasks:
    - name: Ensure nginx is installed and current
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: Ensure nginx service is enabled and running
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true
```
Run safely in dry-run check mode first:
```bash
ansible-playbook -i inventory.ini site.yml --check --diff
```

## 3. Security Best Practices
- Encrypt secrets with **Ansible Vault** or fetch dynamically from **Azure Key Vault**.
- Always specify `FQCN` (`ansible.builtin.apt`) rather than short legacy module names.
- Never embed root SSH passwords; use SSH keys + short-lived bastion access.

## Official References
- Ansible Documentation: https://docs.ansible.com/
