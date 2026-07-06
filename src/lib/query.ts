import type { NextRequest } from "next/server";

export interface DataQuery {
  source: string | null;
  q: string | null;
  from: string | null;
  to: string | null;
  page: number;
  limit: number;
  sort: "asc" | "desc";
}

const MAX_LIMIT = 1000;

/** Parses shared list/export query parameters with safe defaults. */
export function parseDataQuery(request: NextRequest): DataQuery {
  const sp = request.nextUrl.searchParams;
  const page = Math.max(1, Number.parseInt(sp.get("page") ?? "1", 10) || 1);
  const rawLimit = Number.parseInt(sp.get("limit") ?? "100", 10) || 100;
  const limit = Math.min(MAX_LIMIT, Math.max(1, rawLimit));
  return {
    source: sp.get("source"),
    q: sp.get("q"),
    from: sp.get("from"),
    to: sp.get("to"),
    page,
    limit,
    sort: sp.get("sort") === "asc" ? "asc" : "desc",
  };
}
