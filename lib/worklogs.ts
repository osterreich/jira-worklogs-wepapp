import { createJiraClient } from "@/lib/jira";
import type { WorklogQuery, WorklogSummary } from "@/types/worklogs";

function toUtcRange(dateFrom: string, dateTo: string) {
  return {
    from: new Date(`${dateFrom}T00:00:00.000Z`).getTime(),
    to: new Date(`${dateTo}T23:59:59.999Z`).getTime(),
  };
}

function dateRange(dateFrom: string, dateTo: string) {
  const dates: string[] = [];
  for (
    let day = new Date(`${dateFrom}T00:00:00.000Z`);
    day <= new Date(`${dateTo}T00:00:00.000Z`);
    day = new Date(day.getTime() + 24 * 60 * 60 * 1000)
  ) {
    dates.push(day.toISOString().slice(0, 10));
  }
  return dates;
}

function hours(seconds: number) {
  return Number((seconds / 3600).toFixed(2));
}

export async function getWorklogSummary({
  dateFrom,
  dateTo,
  projectKey,
}: WorklogQuery): Promise<WorklogSummary> {
  const { from, to } = toUtcRange(dateFrom, dateTo);
  const jira = createJiraClient();
  const myId = await jira.getMyAccountId();
  const projectPart = projectKey ? `project = ${projectKey} AND ` : "";
  const jql =
    `${projectPart}worklogAuthor = currentUser() ` +
    `AND worklogDate >= "${dateFrom}" AND worklogDate <= "${dateTo}"`;
  const issues = await jira.searchIssuesByJql(jql);
  const dailySeconds = new Map(dateRange(dateFrom, dateTo).map((date) => [date, 0]));
  const perIssue = new Map<string, { key: string; name: string; seconds: number }>();
  const worklogEntries: WorklogSummary["worklogEntries"] = [];
  let totalSeconds = 0;

  for (const issue of issues) {
    const worklogs = await jira.fetchAllWorklogs(issue.key);

    for (const worklog of worklogs) {
      if (worklog.author?.accountId !== myId || !worklog.started) {
        continue;
      }

      const startedMs = new Date(worklog.started).getTime();
      if (Number.isNaN(startedMs) || startedMs < from || startedMs > to) {
        continue;
      }

      const seconds = Number(worklog.timeSpentSeconds || 0);
      const date = new Date(startedMs).toISOString().slice(0, 10);
      totalSeconds += seconds;
      dailySeconds.set(date, (dailySeconds.get(date) || 0) + seconds);
      worklogEntries.push({
        issueKey: issue.key,
        issueName: issue.name,
        issueUrl: `${jira.baseUrl}/browse/${encodeURIComponent(issue.key)}`,
        datetime: worklog.started,
        date,
        seconds,
        hours: hours(seconds),
      });

      const current = perIssue.get(issue.key) || {
        key: issue.key,
        name: issue.name,
        seconds: 0,
      };
      current.seconds += seconds;
      perIssue.set(issue.key, current);
    }
  }

  return {
    range: { from: dateFrom, to: dateTo },
    issueCount: issues.length,
    totalSeconds,
    totalHours: hours(totalSeconds),
    perDay: [...dailySeconds.entries()]
      .filter(([, seconds]) => seconds > 0)
      .map(([date, seconds]) => ({ date, seconds, hours: hours(seconds) })),
    worklogEntries: worklogEntries.sort(
      (a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime(),
    ),
    perIssue: [...perIssue.values()]
      .sort((a, b) =>
        a.key.localeCompare(b.key, undefined, { numeric: true, sensitivity: "base" }),
      )
      .map((item) => ({
        ...item,
        hours: hours(item.seconds),
        issueUrl: `${jira.baseUrl}/browse/${encodeURIComponent(item.key)}`,
      })),
  };
}
