"use client";

type WorklogsFormProps = {
  from: string;
  to: string;
  project: string;
  pending: boolean;
  onSubmit: (values: { from: string; to: string; project: string }) => void;
};

export function WorklogsForm({ from, to, project, pending, onSubmit }: WorklogsFormProps) {
  return (
    <form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); onSubmit({ from: String(form.get("from")), to: String(form.get("to")), project: String(form.get("project") ?? "").trim().toUpperCase() }); }} className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
      <label className="grid gap-1.5 text-sm font-medium text-slate-700">
        From
        <input name="from" type="date" defaultValue={from} required className="rounded-lg border border-slate-200 px-3 py-2 font-normal outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100" />
      </label>
      <label className="grid gap-1.5 text-sm font-medium text-slate-700">
        To
        <input name="to" type="date" defaultValue={to} required className="rounded-lg border border-slate-200 px-3 py-2 font-normal outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100" />
      </label>
      <label className="grid gap-1.5 text-sm font-medium text-slate-700">
        Project key <span className="font-normal text-slate-400">(optional)</span>
        <input name="project" type="text" defaultValue={project} placeholder="PT" className="rounded-lg border border-slate-200 px-3 py-2 font-normal uppercase outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100" />
      </label>
      <div className="flex items-end">
        <button
          type="submit"
          disabled={pending}
          aria-disabled={pending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-80"
        >
          {pending && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {pending ? "Loading worklogs…" : "Fetch worklogs"}
        </button>
      </div>
    </form>
  );
}
