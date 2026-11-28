# Jira Worklogs

Next.js App Router application for viewing Jira worklogs by date range and project.

## Development

Create `.env` from `.env.example` and set:

```text
JIRA_BASE=https://your-company.atlassian.net
JIRA_EMAIL=you@example.com
JIRA_TOKEN=your-jira-api-token
```

For the Amplify deployment, add these same three variables in the app's
Hosting → Environment variables section for the required branch (the current
server code reads `JIRA_BASE`, `JIRA_EMAIL`, and `JIRA_TOKEN` directly).
Do not use the `NEXT_PUBLIC_` prefix: the Jira token must remain server-only.
The repository includes `amplify.yml`, which copies these variables into
Next.js's `.env.production` during the Amplify build so the SSR API can read
them. After changing a variable in Amplify, start a new deployment.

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
