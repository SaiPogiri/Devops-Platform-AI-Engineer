import { useState } from 'react';
import { Check, Copy, Download, ShieldCheck } from 'lucide-react';

const STORAGE_KEY = 'devops-prep-resume-worksheet-v1';

interface WorksheetField {
  key: string;
  label: string;
  placeholder: string;
}

const FIELDS: WorksheetField[] = [
  { key: 'regions', label: '1. Azure Primary & DR Regions', placeholder: 'e.g., East US 2 (Primary) / Central US (DR)' },
  { key: 'clusters', label: '2. AKS Cluster Count, Node Sizes & GPU SKUs', placeholder: 'e.g., 5 env clusters, ~X nodes, GPU SKU family...' },
  { key: 'cni', label: '3. AKS Networking Plugin', placeholder: 'e.g., Azure CNI vs Azure CNI Overlay vs Cilium' },
  { key: 'tfBackend', label: '4. Terraform Remote Backend Layout', placeholder: 'e.g., Storage Account + blob lease lock, folder-per-env vs workspaces' },
  { key: 'jenkinsAgents', label: '5. Jenkins Agent Topology', placeholder: 'e.g., Static Linux/Windows VMs or dynamic AKS pods' },
  { key: 'metrics', label: '6. Verified Metrics (Build Time, MTTR, Cost Wins)', placeholder: 'Only real dashboard numbers — never guess in interviews!' },
  { key: 'migrations', label: '7. Migration Cutover Details (Keycloak / Kafka / Redis)', placeholder: 'Dual-run duration, sync method, rollback trigger...' },
  { key: 'adoAiSearch', label: '8. Azure DevOps & AI Search (Work vs Self-Study)', placeholder: 'Clarify exact production usage vs hands-on labs' },
  { key: 'certs', label: '9. AZ-900 / AZ-104 Issue & Renewal Dates', placeholder: 'e.g., AZ-104 issued MM/YYYY — renew by...' },
  { key: 'incidentStar', label: '10. Sanitized P1/P2 Incident STAR Story (NO PHI!)', placeholder: 'Situation → Action (diagnosis + fix) → Prevention → Result' },
];

function loadWorksheet(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function ResumePrepWorksheet() {
  const [values, setValues] = useState<Record<string, string>>(() => loadWorksheet());
  const [copied, setCopied] = useState(false);

  const filledCount = FIELDS.filter((f) => (values[f.key] ?? '').trim().length > 0).length;

  const update = (key: string, val: string) => {
    const next = { ...values, [key]: val };
    setValues(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const buildMarkdown = () =>
    [
      '# Personal Interview Fact Sheet (Private Local Copy)',
      '',
      ...FIELDS.map((f) => `## ${f.label}\n${(values[f.key] ?? '').trim() || '_Pending personal fill-in_'}\n`),
    ].join('\n');

  const copyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdown());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(values, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'interview-fact-sheet.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl glass-panel p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-900/10 dark:border-white/[0.08] pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-teal-600 dark:text-teal-400">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Private Browser-Only Storage (Never Uploaded)
            </div>
            <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white">
              My Verified Resume Fact Sheet ({filledCount} / {FIELDS.length} ready)
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Fill in your 10 real `[VERIFY WITH USER]` details here so you stay 100% honest and sharp under senior interviewer follow-ups.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied Markdown' : 'Copy Markdown'}
            </button>
            <button
              type="button"
              onClick={downloadJson}
              className="inline-flex items-center gap-1.5 rounded-lg glass-btn-primary px-3 py-1.5 text-xs font-medium"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export JSON
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {FIELDS.map((f) => (
            <label key={f.key} className={`block space-y-1.5 ${f.key === 'incidentStar' ? 'md:col-span-2' : ''}`}>
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{f.label}</span>
              <textarea
                rows={f.key === 'incidentStar' ? 4 : 2}
                value={values[f.key] ?? ''}
                onChange={(e) => update(f.key, e.target.value)}
                placeholder={f.placeholder}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 p-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
