"use client";

import type { WorklogDaySummary, WorklogEntry, WorklogIssueSummary } from "@/types/worklogs";

type WorklogsDashboardProps = {
  perDay: WorklogDaySummary[];
  perIssue: WorklogIssueSummary[];
  worklogEntries: WorklogEntry[];
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function HoursChart({ items }: { items: WorklogDaySummary[] }) {
  if (items.length === 0) {
    return <div className="py-16 text-center text-sm text-slate-500">No data for this range.</div>;
  }

  const width = 900;
  const height = 300;
  const padding = { top: 24, right: 20, bottom: 48, left: 48 };
  const maxHours = Math.max(1, ...items.map((item) => item.hours));
  const x = (index: number) => padding.left + (index / Math.max(1, items.length - 1)) * (width - padding.left - padding.right);
  const y = (hours: number) => height - padding.bottom - (hours / maxHours) * (height - padding.top - padding.bottom);
  const points = items.map((item, index) => `${x(index)},${y(item.hours)}`).join(" ");
  const labelStep = Math.max(1, Math.ceil(items.length / 8));

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[640px]" role="img" aria-label="Hours per day">
        <line x1={padding.left} y1={y(0)} x2={width - padding.right} y2={y(0)} stroke="#cbd5e1" />
        <line x1={padding.left} y1={y(maxHours)} x2={width - padding.right} y2={y(maxHours)} stroke="#e2e8f0" strokeDasharray="4 4" />
        <polyline points={points} fill="none" stroke="#eab308" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {items.map((item, index) => (
          <g key={item.date}>
            <circle cx={x(index)} cy={y(item.hours)} r="4" fill="#111111" />
            {index % labelStep === 0 && <text x={x(index)} y={height - 18} textAnchor="middle" fontSize="11" fill="#64748b">{formatDate(item.date)}</text>}
          </g>
        ))}
        <text x={padding.left - 8} y={y(maxHours) + 4} textAnchor="end" fontSize="11" fill="#64748b">{maxHours}h</text>
        <text x={padding.left - 8} y={y(0) + 4} textAnchor="end" fontSize="11" fill="#64748b">0h</text>
      </svg>
    </div>
  );
}

export function WorklogsDashboard({ perDay, perIssue, worklogEntries }: WorklogsDashboardProps) {
  return (
    <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950">Hours per day</h2>
            <p className="mt-1 text-xs text-slate-500">Your logged time for each day in the selected range.</p>
          </div>
          <ExportCsvButton entries={worklogEntries} />
        </div>
        <div className="mt-4"><HoursChart items={perDay} /></div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950">Issues</h2>
            <p className="mt-1 text-xs text-slate-500">Logged time by Jira issue.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-zinc-700">Sorted by key</span>
        </div>
        {perIssue.length === 0 ? (
          <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">No issues for this range.</div>
        ) : (
          <ul className="mt-4 grid gap-2 md:grid-cols-2">
            {perIssue.map((item) => (
              <li key={item.key} className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <div className="min-w-0">
                  <a href={item.issueUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-zinc-950 underline decoration-slate-300 underline-offset-2 hover:text-slate-600">{item.key}</a>
                  <div className="truncate text-xs text-slate-600" title={item.name}>{item.name}</div>
                </div>
                <span className="shrink-0 rounded-full bg-slate-200 px-2 py-1 text-xs font-semibold text-zinc-800 shadow-sm">{item.hours}h</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function csvCell(value: string | number) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function ExportCsvButton({ entries }: { entries: WorklogEntry[] }) {
  function exportCsv() {
    const rows = [
      ["Issue key", "Issue name", "Issue URL", "Full datetime", "Date", "Hours"],
      ...entries.map((item) => [item.issueKey, item.issueName, item.issueUrl, item.datetime, item.date, item.hours]),
    ];
    const csv = "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `jira-worklogs-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button type="button" onClick={exportCsv} disabled={entries.length === 0} className="rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50">
      Export CSV
    </button>
  );
}
