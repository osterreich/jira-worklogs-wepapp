import { NextResponse } from "next/server";
import { parseWorklogQuery } from "@/lib/worklog-query";
import { getWorklogSummary } from "@/lib/worklogs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const query = parseWorklogQuery({
      from: typeof body.from === "string" ? body.from : undefined,
      to: typeof body.to === "string" ? body.to : undefined,
      project: typeof body.project === "string" ? body.project : undefined,
    });

    if (!query) {
      return NextResponse.json({ error: "Use valid dates and an uppercase Jira project key." }, { status: 400 });
    }

    return NextResponse.json(await getWorklogSummary(query));
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "Unable to fetch Jira worklogs";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
