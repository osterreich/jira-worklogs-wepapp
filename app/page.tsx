"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { WorklogsDashboard } from "@/components/worklogs-dashboard";
import { WorklogsForm } from "@/components/worklogs-form";
import type { WorklogQuery, WorklogSummary } from "@/types/worklogs";

function currentMonthRange() {
  const today = new Date();
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();
  const pad = (value: number) => String(value).padStart(2, "0");
  return {
    from: `${year}-${pad(month + 1)}-01`,
    to: `${year}-${pad(month + 1)}-${pad(new Date(Date.UTC(year, month + 1, 0)).getUTCDate())}`,
  };
}

function Summary({ summary }: { summary: WorklogSummary }) {
  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700 shadow-sm">
      <div>Range: {summary.range.from} .. {summary.range.to}</div>
      <div className="mt-1">Issues matched by JQL: {summary.issueCount}</div>
      <div className="mt-1 text-lg font-semibold text-zinc-950">Total: {summary.totalHours} hours</div>
    </section>
  );
}

async function fetchSummary(query: WorklogQuery) {
  const response = await fetch("/api/worklogs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ from: query.dateFrom, to: query.dateTo, project: query.projectKey ?? "" }),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Unable to fetch Jira worklogs");
  return payload as WorklogSummary;
}

export default function Home() {
  const [formValues, setFormValues] = useState({ from: "", to: "", project: "" });
  const [summary, setSummary] = useState<WorklogSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    async function initialize() {
      const params = new URLSearchParams(window.location.search);
      const range = currentMonthRange();
      const from = params.get("from") ?? range.from;
      const to = params.get("to") ?? range.to;
      const project = params.get("project") ?? "";
      setFormValues({ from, to, project });

      if (!params.has("from") || !params.has("to")) return;

      const query = { dateFrom: from, dateTo: to, projectKey: project || null };
      setPending(true);
      try {
        setSummary(await fetchSummary(query));
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to fetch Jira worklogs");
      } finally {
        setPending(false);
      }
    }

    void initialize();
  }, []);

  async function handleSubmit(values: { from: string; to: string; project: string }) {
    const query = { dateFrom: values.from, dateTo: values.to, projectKey: values.project || null };
    setFormValues(values);
    setError(null);
    setPending(true);
    window.history.replaceState(null, "", `/?from=${encodeURIComponent(values.from)}&to=${encodeURIComponent(values.to)}&project=${encodeURIComponent(values.project)}`);
    try {
      setSummary(await fetchSummary(query));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to fetch Jira worklogs");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-xl shadow-slate-200/50">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <Image
                src="/statut.jpg"
                alt="Statut"
                width={48}
                height={48}
                className="rounded-xl object-cover shadow-sm"
              />
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">Statut Worklogs</h1>
            </div>
            <p className="mt-1 text-sm text-slate-600">Select a date range and fetch your worklog totals.</p>
          </div>
          <div className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-zinc-700">Worklog analytics</div>
        </div>
        <WorklogsForm {...formValues} pending={pending} onSubmit={handleSubmit} />
        {!summary && !error && !pending && <p className="mt-6 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-500">Ready. Choose a range to load worklogs from Jira.</p>}
        {error && <p className="mt-6 rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">Error: {error}</p>}
        {summary && <Summary summary={summary} />}
        {summary && <WorklogsDashboard perDay={summary.perDay} perIssue={summary.perIssue} worklogEntries={summary.worklogEntries} />}
      </div>
    </main>
  );
}
