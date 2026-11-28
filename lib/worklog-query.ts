import type { WorklogQuery } from "@/types/worklogs";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function parseWorklogQuery(searchParams: SearchParams): WorklogQuery | null {
  const dateFrom = firstValue(searchParams.from) ?? "";
  const dateTo = firstValue(searchParams.to) ?? "";
  const project = (firstValue(searchParams.project) ?? "").trim().toUpperCase();

  if (!isDate(dateFrom) || !isDate(dateTo) || dateFrom > dateTo) return null;
  if (project && !/^[A-Z][A-Z0-9_]*$/.test(project)) return null;

  return { dateFrom, dateTo, projectKey: project || null };
}
