# DevOps, Cloud & Kubernetes Command Cheat Sheets

> High-signal daily commands for troubleshooting rounds and rapid last-minute revision. Always replace `<PLACEHOLDER>` values.

---

## Kubernetes (`kubectl`)
```bash
# Context & cluster health
kubectl cluster-info
kubectl get nodes -o wide
kubectl top nodes

# Pod failure triage
kubectl get pods -A --field-selector=status.phase!=Running
kubectl describe pod <pod> -n <ns>
kubectl logs <pod> -n <ns> --previous --tail=200
kubectl get events -n <ns> --sort-by=.lastTimestamp | tail -n 30

# Networking & endpoints
kubectl get svc,endpoints,ingress -n <ns>
kubectl run net-debug --rm -it --restart=Never --image=busybox:1.36 -- nslookup <service>

# Safe rollout & node ops
kubectl rollout status deployment/<dep> -n <ns>
kubectl rollout undo deployment/<dep> -n <ns>
kubectl cordon <node>
kubectl drain <node> --ignore-daemonsets --delete-emptydir-data
```

## Azure CLI (`az`)
```bash
az aks get-credentials --resource-group <rg> --name <aks> --overwrite-existing
az aks check-acr --resource-group <rg> --name <aks> --acr <acr>.azurecr.io
az aks nodepool list --resource-group <rg> --cluster-name <aks> -o table
az network application-gateway show-backend-health --name <agw> --resource-group <rg>
az keyvault secret list --vault-name <kv> -o table
```

## Terraform
```bash
terraform init -upgrade
terraform fmt -check -recursive
terraform validate
terraform plan -out=tfplan
terraform plan -refresh-only          # Check drift without applying changes
terraform state list
terraform show -no-color tfplan
```

## Argo CD
```bash
argocd app list
argocd app get <app>
argocd app diff <app>
argocd app history <app>
argocd app rollback <app> <revision-id>
```

## Linux Performance & Networking
```bash
df -h && df -i                       # Disk space & inode exhaustion
free -h && vmstat 1 5                # Memory & CPU scheduling queue
iostat -xz 1 5                       # Disk I/O saturation
ss -tulnp                            # Listening sockets & owning PID
ps aux --sort=-%mem | head -n 10     # Top memory consumers
dmesg -T | grep -i -E "oom|killed"   # Check kernel OOM killer events
journalctl -u kubelet -n 100 --no-pager
```

## TLS / Certificates (`openssl`)
```bash
openssl s_client -connect <host>:443 -servername <host> </dev/null 2>/dev/null | openssl x509 -noout -dates -issuer -subject
```

## Docker
```bash
docker build --target prod -t <repo>:<tag> .
docker stats --no-stream
docker system df
docker logs --tail=200 -f <container>
```

## Redis & Kafka Quick Checks
```bash
# Redis (never run KEYS * in production — use SCAN!)
redis-cli -h <host> -p 6380 --tls ping
redis-cli -h <host> -p 6380 --tls info memory

# Kafka consumer lag
kafka-consumer-groups.sh --bootstrap-server <broker:9092> --describe --group <group-id>
```
