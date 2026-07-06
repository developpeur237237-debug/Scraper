import type { NextRequest } from "next/server";
import { isAuthorized } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { fetchItems } from "@/lib/items";
import { parseDataQuery } from "@/lib/query";

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return jsonError("unauthorized", "Jeton d'API invalide.", 401);
  }
  const query = parseDataQuery(request);
  try {
    const { items, count } = await fetchItems(query);
    return jsonOk({
      items,
      page: query.page,
      limit: query.limit,
      total: count,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return jsonError("db_error", message, 500);
  }
}
