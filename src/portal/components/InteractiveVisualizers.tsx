import { useState } from 'react';
import { ArrowRight, CheckCircle2, Layers, Network, RefreshCw } from 'lucide-react';

const REQUEST_STEPS = [
  {
    id: 'browser',
    title: '1. Client / Browser',
    layer: 'L7 Application',
    protocol: 'HTTPS Request',
    detail: 'User clicks "View Orders". The browser prepares an HTTPS request with a bearer JWT token.',
    command: 'curl -vI https://api.example.com/healthz',
  },
  {
    id: 'dns',
    title: '2. DNS Lookup',
    layer: 'L7 Naming',
    protocol: 'UDP / TCP Port 53',
    detail: 'DNS translates the human-readable domain name into a routable IP address.',
    command: 'dig api.example.com +short',
  },
  {
    id: 'tcp',
    title: '3. TCP & TLS Handshake',
    layer: 'L4–L6 Transport / Encryption',
    protocol: 'TCP 443 · SYN → SYN-ACK → ACK',
    detail: 'Establishes a reliable encrypted tunnel so traffic cannot be read or tampered with in transit.',
    command: 'openssl s_client -connect api.example.com:443 -servername api.example.com </dev/null',
  },
  {
    id: 'gateway',
    title: '4. WAF & API Gateway (APIM)',
    layer: 'L7 Security Edge',
    protocol: 'OAuth2 JWT · Rate / TPM Limit',
    detail: 'Validates JWT claims, blocks prompt injection / attacks, enforces rate limits, and routes safely.',
    command: 'az apim show --name <APIM_NAME> --resource-group <RG>',
  },
  {
    id: 'pod',
    title: '5. AKS Pod (Microservice / FastAPI)',
    layer: 'Compute Runtime',
    protocol: 'Container Port 8080',
    detail: 'Non-root container reads secrets via Key Vault CSI + Workload Identity and runs business logic.',
    command: 'kubectl logs -n ai-platform deploy/fastapi-ai-agent --tail=50',
  },
  {
    id: 'db',
    title: '6. Database / Redis Cache',
    layer: 'Data Layer',
    protocol: 'Private Endpoint (TLS)',
    detail: 'Reads/writes durable records or returns cached responses over a private VNet link with zero public exposure.',
    command: 'Test-NetConnection -ComputerName <REDIS_PRIVATE_FQDN> -Port 6380',
  },
];

const GITOPS_STEPS = [
  { step: '1. Commit', desc: 'Developer opens a Pull Request updating app code or Helm/Kustomize values.' },
  { step: '2. CI Gate', desc: 'Jenkins / GitHub Actions builds, tests, scans (SonarQube/Trivy), generates SBOM, and signs image.' },
  { step: '3. Registry + Tag', desc: 'Verified digest pushes to ACR; CI bumps image tag in the separate GitOps config repo.' },
  { step: '4. Argo CD Diff', desc: 'Argo CD continuously compares desired state in Git against live AKS state.' },
  { step: '5. Self-Heal Sync', desc: 'ServerSideApply reconciles AKS and reverts unauthorized manual drift automatically.' },
];

export function InteractiveVisualizers() {
  const [tab, setTab] = useState<'request' | 'containers' | 'gitops'>('request');
  const [reqIdx, setReqIdx] = useState(0);
  const [gitOpsIdx, setGitOpsIdx] = useState(0);
  const [copyOrderGood, setCopyOrderGood] = useState(true);

  const activeReq = REQUEST_STEPS[reqIdx];

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">Interactive Architecture Labs</p>
          <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white">
            Explore how systems actually work
          </h2>
        </div>

        <div className="inline-flex max-w-full flex-wrap rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1">
          {[
            { id: 'request', label: 'Request / OSI', icon: Network },
            { id: 'containers', label: 'Docker Layers', icon: Layers },
            { id: 'gitops', label: 'GitOps Loop', icon: RefreshCw },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as 'request' | 'containers' | 'gitops')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === id
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'request' && (
        <div className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
            {REQUEST_STEPS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setReqIdx(i)}
                className={`min-h-[48px] rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                  i === reqIdx
                    ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 hover:border-sky-500/40'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 sm:p-5 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-sky-600 dark:text-sky-400 font-mono">
              <span>{activeReq.layer}</span>
              <span>·</span>
              <span>{activeReq.protocol}</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">{activeReq.detail}</p>
            <div className="overflow-x-auto rounded-lg bg-[#0B1120] p-3 font-mono text-xs text-slate-200">
              <code>$ {activeReq.command}</code>
            </div>
          </div>
        </div>
      )}

      {tab === 'containers' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCopyOrderGood(true)}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium ${
                copyOrderGood
                  ? 'border-emerald-600 bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              Optimized Dockerfile Order (Fast Rebuild)
            </button>
            <button
              type="button"
              onClick={() => setCopyOrderGood(false)}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium ${
                !copyOrderGood
                  ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              Naive Dockerfile Order (Cache Busted)
            </button>
          </div>

          <div className="grid gap-2 sm:grid-cols-4">
            {(copyOrderGood
              ? [
                  { name: 'FROM python:3.12-slim', status: 'CACHED', tone: 'good' },
                  { name: 'COPY requirements.txt .', status: 'CACHED', tone: 'good' },
                  { name: 'RUN pip install -r reqs', status: 'CACHED', tone: 'good' },
                  { name: 'COPY app/ ./app/', status: 'REBUILT (1s)', tone: 'change' },
                ]
              : [
                  { name: 'FROM python:3.12-slim', status: 'CACHED', tone: 'good' },
                  { name: 'COPY . .', status: 'CACHE BUSTED', tone: 'bad' },
                  { name: 'RUN pip install -r reqs', status: 'REBUILT (3–4m!)', tone: 'bad' },
                  { name: 'CMD ["uvicorn", ...]', status: 'REBUILT', tone: 'bad' },
                ]
            ).map((layer) => (
              <div
                key={layer.name}
                className={`rounded-lg border p-3 text-xs ${
                  layer.tone === 'good'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                    : layer.tone === 'change'
                      ? 'border-sky-500/40 bg-sky-500/10 text-sky-800 dark:text-sky-200'
                      : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                }`}
              >
                <p className="font-mono break-words">{layer.name}</p>
                <p className="mt-1.5 font-semibold">{layer.status}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Changing 1 line of application code invalidates the layer where it is copied <strong>and every layer below it</strong>.
          </p>
        </div>
      )}

      {tab === 'gitops' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {GITOPS_STEPS.map((g, i) => (
              <button
                key={g.step}
                type="button"
                onClick={() => setGitOpsIdx(i)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  i === gitOpsIdx
                    ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {i < gitOpsIdx && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />}
                {g.step}
                {i < GITOPS_STEPS.length - 1 && <ArrowRight className="h-3 w-3 opacity-50" aria-hidden="true" />}
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 text-sm text-slate-800 dark:text-slate-200">
            <strong className="font-display text-slate-900 dark:text-white">{GITOPS_STEPS[gitOpsIdx].step}:</strong>{' '}
            {GITOPS_STEPS[gitOpsIdx].desc}
          </div>
        </div>
      )}
    </section>
  );
}
