import type { NextRequest } from "next/server";
import { isAuthorized } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { fetchAllItems } from "@/lib/items";
import { parseDataQuery } from "@/lib/query";
import { toCsv } from "@/lib/export/csv";
import { toJson } from "@/lib/export/json";

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return jsonError("unauthorized", "Jeton d'API invalide.", 401);
  }

  const sp = request.nextUrl.searchParams;
  const format = sp.get("format") ?? "json";
  if (format !== "csv" && format !== "json") {
    return jsonError("bad_request", "format doit être 'csv' ou 'json'.", 400);
  }

  const { source, q, from, to, sort } = parseDataQuery(request);
  let items;
  try {
    items = await fetchAllItems({ source, q, from, to, sort });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return jsonError("db_error", message, 500);
  }

  // Flatten each item's JSON payload with useful metadata columns.
  const records = items.map((item) => ({
    id: item.id,
    source_id: item.source_id,
    external_id: item.external_id,
    scraped_at: item.scraped_at,
    ...item.data,
  }));

  const stamp = new Date().toISOString().slice(0, 10);

  if (format === "csv") {
    const body = toCsv(records, { bom: true });
    return new Response(body, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="export-${stamp}.csv"`,
      },
    });
  }

  const pretty = sp.get("pretty") === "true";
  return new Response(toJson(records, pretty), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="export-${stamp}.json"`,
    },
  });
}
