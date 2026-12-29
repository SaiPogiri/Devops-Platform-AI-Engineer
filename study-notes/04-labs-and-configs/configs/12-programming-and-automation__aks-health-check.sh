#!/usr/bin/env bash
set -euo pipefail

# Read-only AKS / Kubernetes health check script.
# Usage: ./aks-health-check.sh [namespace]

NAMESPACE="${1:-default}"

if ! command -v kubectl >/dev/null 2>&1; then
  echo "ERROR: kubectl is not installed or not in PATH." >&2
  exit 2
fi

echo "==> Checking node readiness"
kubectl get nodes -o custom-columns='NAME:.metadata.name,STATUS:.status.conditions[?(@.type=="Ready")].status,VERSION:.status.nodeInfo.kubeletVersion'

echo ""
echo "==> Non-Running / unhealthy pods in namespace: ${NAMESPACE}"
kubectl get pods -n "${NAMESPACE}" --field-selector='status.phase!=Running,status.phase!=Succeeded' || true

echo ""
echo "==> Pods with high restarts (>= 3) in namespace: ${NAMESPACE}"
kubectl get pods -n "${NAMESPACE}" -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{range .status.containerStatuses[*]}{.restartCount}{" "}{end}{"\n"}{end}' \
  | awk '{ sum=0; for(i=2;i<=NF;i++) sum+=$i; if (sum>=3) print $1 "\trestarts=" sum }'

echo ""
echo "==> Unbound PVCs in namespace: ${NAMESPACE}"
kubectl get pvc -n "${NAMESPACE}" --no-headers 2>/dev/null | awk '$2 != "Bound" {print}' || true

echo ""
echo "==> Last 15 Warning events in namespace: ${NAMESPACE}"
kubectl get events -n "${NAMESPACE}" --field-selector type=Warning --sort-by='.lastTimestamp' | tail -n 15 || true
