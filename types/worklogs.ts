export type WorklogQuery = {
  dateFrom: string;
  dateTo: string;
  projectKey: string | null;
};

export type WorklogEntry = {
  issueKey: string;
  issueName: string;
  issueUrl: string;
  datetime: string;
  date: string;
  seconds: number;
  hours: number;
};

export type WorklogIssueSummary = {
  key: string;
  name: string;
  seconds: number;
  hours: number;
  issueUrl: string;
};

export type WorklogDaySummary = {
  date: string;
  seconds: number;
  hours: number;
};

export type WorklogSummary = {
  range: {
    from: string;
    to: string;
  };
  issueCount: number;
  totalSeconds: number;
  totalHours: number;
  perDay: WorklogDaySummary[];
  worklogEntries: WorklogEntry[];
  perIssue: WorklogIssueSummary[];
};
