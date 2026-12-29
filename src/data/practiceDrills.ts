export interface BugDrill {
  id: string;
  title: string;
  domain: 'Dockerfile' | 'Kubernetes' | 'NetworkPolicy' | 'Terraform' | 'Rego' | 'Argo CD' | 'PromQL' | 'Jenkins' | 'KEDA' | 'APIM XML';
  difficulty: 'Intermediate' | 'Senior' | 'Architect';
  prompt: string;
  lines: string[];
  bugLineIndex: number; // 0-indexed
  explanation: string;
  prodImpact: string;
  fixedSnippet: string;
}

export const SPOT_THE_BUG_DRILLS: BugDrill[] = [
  {
    id: 'bug-docker-cache-secret',
    title: 'Production Python Dockerfile — Hidden Layer Leak',
    domain: 'Dockerfile',
    difficulty: 'Intermediate',
    prompt: 'Click the line that introduces a permanent secret exposure inside the pushed container image.',
    lines: [
      'FROM python:3.12-slim',
      'WORKDIR /app',
      'COPY requirements.txt .',
      'RUN pip install --no-cache-dir -r requirements.txt',
      'COPY .env /app/.env',
      'COPY app/ ./app/',
      'RUN rm -f /app/.env',
      'CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080"]',
    ],
    bugLineIndex: 4,
    explanation:
      'Docker layers are immutable. Copying `.env` creates a layer containing the secrets forever — running `rm -f /app/.env` on line 7 only hides it in the final view, NOT from `docker save` or registry history!',
    prodImpact:
      'Anyone with pull access to the image can extract API keys and DB passwords directly from layer tarballs.',
    fixedSnippet:
      '# Remove COPY .env and RUN rm completely.\n# Inject secrets at runtime via Key Vault CSI / Workload Identity\n# or during build with: RUN --mount=type=secret,id=token ...',
  },
  {
    id: 'bug-k8s-liveness',
    title: 'Kubernetes Probe — Cascading Outage Trigger',
    domain: 'Kubernetes',
    difficulty: 'Senior',
    prompt: 'Click the line that can turn a temporary database slowdown into a full AKS pod restart storm.',
    lines: [
      'containers:',
      '  - name: claims-api',
      '    image: corp.azurecr.io/claims-api@sha256:abc123',
      '    livenessProbe:',
      '      httpGet:',
      '        path: /health/deep-db-check',
      '        port: 8080',
      '      periodSeconds: 10',
      '      failureThreshold: 3',
    ],
    bugLineIndex: 5,
    explanation:
      '`livenessProbe` must ONLY check whether the container process itself is alive and not deadlocked. Calling a downstream database inside `livenessProbe` kills healthy API pods whenever the DB blips!',
    prodImpact:
      'A 30-second DB failover triggers mass `CrashLoopBackOff` restarts across all API replicas right when the DB recovers.',
    fixedSnippet:
      'readinessProbe:\n  httpGet:\n    path: /health/ready   # checks DB/cache to stop routing traffic\nlivenessProbe:\n  httpGet:\n    path: /health/live    # lightweight in-process check ONLY',
  },
  {
    id: 'bug-netpol-or',
    title: 'NetworkPolicy — Classic YAML AND-vs-OR Bug',
    domain: 'NetworkPolicy',
    difficulty: 'Senior',
    prompt: 'Click the line that accidentally opens egress traffic to ALL namespaces and pods instead of only CoreDNS in `kube-system`.',
    lines: [
      'apiVersion: networking.k8s.io/v1',
      'kind: NetworkPolicy',
      'metadata:',
      '  name: allow-dns-only',
      'spec:',
      '  policyTypes: ["Egress"]',
      '  egress:',
      '    - to:',
      '        - namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } }',
      '        - podSelector: { matchLabels: { k8s-app: kube-dns } }',
      '      ports: [{ protocol: UDP, port: 53 }]',
    ],
    bugLineIndex: 9,
    explanation:
      'The leading dash `-` before `podSelector` turns `namespaceSelector` and `podSelector` into two separate list items (**OR** logic), allowing port 53 traffic to ANY pod named `kube-dns` in ANY namespace — or ANY pod inside `kube-system`!',
    prodImpact:
      'Silently violates least-privilege egress isolation by granting overly broad pod access across namespaces.',
    fixedSnippet:
      '    - to:\n        - namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } }\n          podSelector: { matchLabels: { k8s-app: kube-dns } }  # NO dash = AND!',
  },
  {
    id: 'bug-terraform-public',
    title: 'Terraform HIPAA Storage Account — Public Exposure',
    domain: 'Terraform',
    difficulty: 'Intermediate',
    prompt: 'Click the line that violates zero-trust / HIPAA private networking requirements.',
    lines: [
      'resource "azurerm_storage_account" "phi_exports" {',
      '  name                     = "stphiexportsprod01"',
      '  resource_group_name      = azurerm_resource_group.prod.name',
      '  location                 = var.location',
      '  account_tier             = "Standard"',
      '  account_replication_type = "GRS"',
      '  min_tls_version          = "TLS1_2"',
      '  public_network_access_enabled = true',
      '}',
    ],
    bugLineIndex: 7,
    explanation:
      'Setting `public_network_access_enabled = true` exposes the storage endpoint on the public internet even if you later attach a Private Endpoint.',
    prodImpact:
      'Fails Trivy/Checkov/Azure Policy HIPAA compliance checks and widens credential-abuse blast radius.',
    fixedSnippet:
      '  public_network_access_enabled = false\n  allow_nested_items_to_be_public = false\n  # Route access exclusively via azurerm_private_endpoint + Private DNS Zone',
  },
  {
    id: 'bug-rego-v1',
    title: 'OPA Rego Policy — Missing Keyword Trap',
    domain: 'Rego',
    difficulty: 'Senior',
    prompt: 'Click the line that fails strict OPA **Rego v1** syntax checks (`opa check` / Conftest).',
    lines: [
      'package terraform.storage',
      '',
      'deny[msg] {',
      '  some rc in input.resource_changes',
      '  rc.type == "azurerm_storage_account"',
      '  rc.change.after.public_network_access_enabled == true',
      '  msg := sprintf("Public storage denied: %s", [rc.address])',
      '}',
    ],
    bugLineIndex: 2,
    explanation:
      'Rego v1 requires explicit `contains` and `if` keywords on partial set rules (`deny contains msg if { ... }`). Legacy `deny[msg] {` syntax fails under strict OPA v1.',
    prodImpact:
      'CI policy gates break immediately after upgrading OPA or Conftest to v1-default releases.',
    fixedSnippet:
      'deny contains msg if {\n  some rc in input.resource_changes\n  ...\n}',
  },
  {
    id: 'bug-argocd-hpa',
    title: 'Argo CD Application — Fighting HPA Scale-Outs',
    domain: 'Argo CD',
    difficulty: 'Senior',
    prompt: 'Click the line that causes Argo CD `selfHeal: true` to repeatedly undo HPA scaling during peak traffic.',
    lines: [
      'apiVersion: apps/v1',
      'kind: Deployment',
      'metadata:',
      '  name: checkout-api',
      'spec:',
      '  replicas: 2',
      '  selector:',
      '    matchLabels: { app: checkout-api }',
      '  template:',
      '    spec:',
      '      containers: [{ name: api, image: corp.azurecr.io/checkout:v1.4.0 }]',
    ],
    bugLineIndex: 5,
    explanation:
      'When an HPA or KEDA scaler manages a Deployment, leaving a hardcoded `spec.replicas: 2` in Git causes Argo CD with `selfHeal: true` to keep resetting replicas back down to `2` during traffic spikes!',
    prodImpact:
      'Constant flapping between `2` and `10` replicas causes latency spikes and dropped requests under load.',
    fixedSnippet:
      '# Option A: Omit spec.replicas from Git Deployment entirely\n# Option B: Add ignoreDifferences in Argo CD Application:\n#   - group: apps\n#     kind: Deployment\n#     jsonPointers: ["/spec/replicas"]',
  },
  {
    id: 'bug-promql-quantile',
    title: 'PromQL Alert — Misleading Tail Latency Query',
    domain: 'PromQL',
    difficulty: 'Senior',
    prompt: 'Click the line that produces a mathematically invalid p95 latency metric across pods.',
    lines: [
      'groups:',
      '  - name: api-slo',
      '    rules:',
      '      - alert: HighP95Latency',
      '        expr: avg(http_request_duration_p95_seconds) > 0.5',
      '        for: 5m',
      '        labels:',
      '          severity: page',
    ],
    bugLineIndex: 4,
    explanation:
      'Averaging precomputed per-pod percentiles (`avg(..._p95)`) hides real tail latency spikes when one pod serves slow requests or unequal traffic volumes.',
    prodImpact:
      'Alerts stay silently green while 20% of users on a degraded pod experience multi-second timeouts.',
    fixedSnippet:
      'expr: histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le)) > 0.5',
  },
  {
    id: 'bug-jenkins-lib',
    title: 'Jenkinsfile — Shared Library Blast-Radius Risk',
    domain: 'Jenkins',
    difficulty: 'Intermediate',
    prompt: 'Click the line that lets a single untested commit instantly break all 100+ microservice builds.',
    lines: [
      '@Library("platform-ci@main") _',
      '',
      'standardPipeline(',
      '  stack: "maven",',
      '  imageName: "claims-service",',
      '  sonarProjectKey: "claims-svc"',
      ')',
    ],
    bugLineIndex: 0,
    explanation:
      'Tracking a mutable branch (`@main`) in production Jenkinsfiles removes version control safety and creates an instant supply-chain and outage blast radius across every microservice repo.',
    prodImpact:
      'A typo or breaking change in the Shared Library halts weekly production releases company-wide.',
    fixedSnippet:
      '@Library("platform-ci@v2.4.0") _   // Pin an immutable SemVer tag!',
  },
  {
    id: 'bug-keda-partitions',
    title: 'KEDA Kafka Scaler — Wasted Idle Pods',
    domain: 'KEDA',
    difficulty: 'Senior',
    prompt: 'Click the line that wastes money by spinning up pods Kafka can never assign work to (topic has 6 partitions).',
    lines: [
      'apiVersion: keda.sh/v1alpha1',
      'kind: ScaledObject',
      'metadata:',
      '  name: claims-consumer-scaler',
      'spec:',
      '  scaleTargetRef: { name: claims-consumer }',
      '  minReplicaCount: 1',
      '  maxReplicaCount: 18',
      '  triggers:',
      '    - type: kafka',
      '      metadata: { topic: claims.submitted, lagThreshold: "500" }',
    ],
    bugLineIndex: 7,
    explanation:
      'Within one Kafka consumer group, only ONE consumer instance can read each partition at a time. With `6` partitions, setting `maxReplicaCount: 18` leaves `12` pods completely idle burning RAM and CPU requests!',
    prodImpact:
      'Triple the compute bill with zero reduction in Kafka consumer lag.',
    fixedSnippet:
      '  maxReplicaCount: 6   # Always match (or stay <=) topic partition count!',
  },
  {
    id: 'bug-apim-phi-cache',
    title: 'Azure APIM AI Gateway — HIPAA Cross-Patient Data Leak',
    domain: 'APIM XML',
    difficulty: 'Architect',
    prompt: 'Click the line that risks returning Patient A’s health answer to Patient B on a Medicare portal.',
    lines: [
      '<policies>',
      '  <inbound>',
      '    <validate-jwt header-name="Authorization" failed-validation-httpcode="401">',
      '      <audiences><audience>api://claims-ai</audience></audiences>',
      '    </validate-jwt>',
      '    <azure-openai-semantic-cache-lookup score-threshold="0.80" />',
      '    <azure-openai-token-limit counter-key="@(context.Subscription.Id)" tokens-per-minute="20000" />',
      '  </inbound>',
      '</policies>',
    ],
    bugLineIndex: 5,
    explanation:
      'Semantic caching matches prompts by *meaning* across callers. On a route containing member/patient PHI, a similar prompt from Patient B can receive Patient A’s cached answer — a severe HIPAA breach!',
    prodImpact:
      'Cross-tenant/cross-patient Protected Health Information disclosure.',
    fixedSnippet:
      '<!-- Disable semantic caching on ANY route carrying PHI/PII.\n     Restrict semantic caching strictly to public non-PHI FAQs (e.g., clinic hours). -->',
  },
];
