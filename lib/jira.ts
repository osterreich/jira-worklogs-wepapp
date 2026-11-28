type JiraIssue = {
  key: string;
  fields?: {
    summary?: string;
  };
};

type JiraWorklog = {
  author?: {
    accountId?: string;
  };
  started?: string;
  timeSpentSeconds?: number;
};

type JiraSearchResponse = {
  issues?: JiraIssue[];
  isLast?: boolean;
  nextPageToken?: string;
};

type JiraWorklogResponse = {
  worklogs?: JiraWorklog[];
  total?: number;
};

export type JiraClient = {
  baseUrl: string;
  getMyAccountId(): Promise<string>;
  searchIssuesByJql(jql: string): Promise<Array<{ key: string; name: string }>>;
  fetchAllWorklogs(issueKey: string): Promise<JiraWorklog[]>;
};

function requiredEnv(name: "JIRA_BASE" | "JIRA_EMAIL" | "JIRA_TOKEN") {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

function normalizeBaseUrl(value: string) {
  return value.replace(/\/+$/, "");
}

async function jiraRequest<T>(
  baseUrl: string,
  authHeader: string,
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      Authorization: authHeader,
      Accept: "application/json",
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(60_000),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Jira request failed (${response.status}): ${body}`);
  }

  return response.json() as Promise<T>;
}

export function createJiraClient(): JiraClient {
  const baseUrl = normalizeBaseUrl(requiredEnv("JIRA_BASE"));
  const email = requiredEnv("JIRA_EMAIL");
  const token = requiredEnv("JIRA_TOKEN");
  const authHeader = `Basic ${Buffer.from(`${email}:${token}`).toString("base64")}`;

  return {
    baseUrl,

    async getMyAccountId() {
      const response = await jiraRequest<{ accountId?: string }>(
        baseUrl,
        authHeader,
        "/rest/api/3/myself",
      );

      if (!response.accountId) {
        throw new Error("Jira did not return the current account ID");
      }

      return response.accountId;
    },

    async searchIssuesByJql(jql) {
      const issues: Array<{ key: string; name: string }> = [];
      let nextPageToken: string | null = null;

      while (true) {
        const body: { jql: string; maxResults: number; fields: string[]; nextPageToken?: string } = {
          jql,
          maxResults: 100,
          fields: ["summary"],
        };

        if (nextPageToken) {
          body.nextPageToken = nextPageToken;
        }

        const response = await jiraRequest<JiraSearchResponse>(
          baseUrl,
          authHeader,
          "/rest/api/3/search/jql",
          {
            method: "POST",
            body: JSON.stringify(body),
          },
        );

        for (const issue of response.issues ?? []) {
          issues.push({
            key: issue.key,
            name: issue.fields?.summary || issue.key,
          });
        }

        if (response.isLast === true || !response.nextPageToken) {
          break;
        }

        nextPageToken = response.nextPageToken;
      }

      return issues;
    },

    async fetchAllWorklogs(issueKey) {
      const worklogs: JiraWorklog[] = [];
      let startAt = 0;

      while (true) {
        const response = await jiraRequest<JiraWorklogResponse>(
          baseUrl,
          authHeader,
          `/rest/api/3/issue/${encodeURIComponent(issueKey)}/worklog?startAt=${startAt}&maxResults=100`,
        );
        const batch = response.worklogs ?? [];
        worklogs.push(...batch);
        startAt += batch.length;

        const total = response.total ?? worklogs.length;
        if (startAt >= total || batch.length === 0) {
          break;
        }
      }

      return worklogs;
    },
  };
}
