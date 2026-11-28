# Jira Worklogs

Next.js App Router application for viewing Jira worklogs by date range and project.

## Development

Create `.env` from `.env.example` and set:

```text
JIRA_BASE=https://your-company.atlassian.net
JIRA_EMAIL=you@example.com
JIRA_TOKEN=your-jira-api-token
```

Then run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

The Jira request and aggregation logic run on the server. The browser receives only the prepared worklog summary.

## Verification

```bash
npm run lint
npx tsc --noEmit
npm run build
```
