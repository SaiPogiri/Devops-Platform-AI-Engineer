# Lab 09 — OPA Gatekeeper & Rego v1 Unit Testing Lab (`kind` + `gator` + `opa`, $0 Local)

> **Status:** `Needs Hands-On Validation` — runs 100% locally with free open-source tools ($0 cloud spend).

## Learning Goals
1. Install **OPA Gatekeeper** into a local `kind` cluster and verify webhook health.
2. Deploy our `ConstraintTemplate` + `Constraint` (`warn` mode) and inspect detective **Audit violations** in `.status.violations`.
3. Promote `enforcementAction` to `deny` and test rejection + safe rollback.
4. Run offline **Rego v1 unit tests** using `opa test` (positive & negative fixtures) with zero cluster required.

## Prerequisites
- Docker + `kubectl` + `kind` + `helm`
- `opa` CLI (`opa version`) — free single binary
- Optional: `gator` CLI (Gatekeeper's offline Constraint verifier)

## Part 1 — Offline Rego v1 Unit Tests (`opa test`)
```bash
cd interview-preparation/23-policy-and-governance-university
opa test -v terraform-deny-public-storage.rego terraform-deny-public-storage_test.rego
```
*Expected Output:* All tests pass (`PASS`), proving our Rego policy blocks public blobs, `TLS1_0`, public network access, warns on missing `cost-center` tag, AND passes compliant resources cleanly.

## Part 2 — Install Gatekeeper on Local `kind`
```bash
kind create cluster --name gatekeeper-lab
helm repo add gatekeeper https://open-policy-agent.github.io/gatekeeper/charts
helm repo update
helm install gatekeeper gatekeeper/gatekeeper \
  --namespace gatekeeper-system --create-namespace --wait

kubectl get pods -n gatekeeper-system
```

## Part 3 — Deploy `ConstraintTemplate` & Audit Violations
```bash
kubectl apply -f interview-preparation/23-policy-and-governance-university/gatekeeper-required-labels.yaml

# Wait until CRD is created and status shows CREATED: true
kubectl get constrainttemplates k8srequiredlabels
```

Deploy a deliberately non-compliant Deployment (missing `team` and `cost-center` labels):
```bash
kubectl create deployment missing-labels --image=nginx:1.27-alpine -n default
```
*Expected Behavior (under `enforcementAction: warn`):* Deployment **is created**, AND kubectl prints a **Warning** header listing missing labels! Wait ~60s for the Audit controller, then inspect detective findings:
```bash
kubectl get k8srequiredlabels must-have-governance-labels -o jsonpath='{.status.violations}' | jq .
```

## Part 4 — Promote to `deny` & Verify Blocking
```bash
kubectl patch k8srequiredlabels must-have-governance-labels --type=merge \
  -p '{"spec":{"enforcementAction":"deny"}}'

# Negative test: MUST be rejected!
kubectl create deployment blocked-deploy --image=nginx:1.27-alpine -n default

# Positive test: includes all 3 required labels -> MUST succeed!
cat <<'EOF' | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: compliant-deploy
  namespace: default
  labels:
    app.kubernetes.io/part-of: billing
    team: finops
    cost-center: cc-402
spec:
  replicas: 1
  selector: { matchLabels: { app: compliant-deploy } }
  template:
    metadata: { labels: { app: compliant-deploy } }
    spec:
      containers:
        - name: web
          image: nginx:1.27-alpine
EOF
```

## Part 5 — Troubleshooting Broken Rego & Safe Rollback
1. If `CREATED` is `false` on a `ConstraintTemplate`, run:
   `kubectl describe constrainttemplate <name>` to read Rego compiler errors in `.status.byPod[].errors`.
2. To unblock an urgent deploy safely, patch `enforcementAction` back to `warn` or `dryrun` instead of deleting Gatekeeper:
   `kubectl patch k8srequiredlabels must-have-governance-labels --type=merge -p '{"spec":{"enforcementAction":"warn"}}'`

## Cleanup
```bash
kind delete cluster --name gatekeeper-lab
```

## Official References
- OPA Gatekeeper Installation & Audit: https://open-policy-agent.github.io/gatekeeper/website/docs/audit/
- Gatekeeper `gator` CLI Testing: https://open-policy-agent.github.io/gatekeeper/website/docs/gator/
- OPA Policy Testing (`opa test`): https://www.openpolicyagent.org/docs/latest/policy-testing/
