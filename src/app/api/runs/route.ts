import type { NextRequest } from "next/server";
import { isAuthorized } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return jsonError("unauthorized", "Jeton d'API invalide.", 401);
  }
  const sp = request.nextUrl.searchParams;
  const limit = Math.min(
    200,
    Math.max(1, Number.parseInt(sp.get("limit") ?? "50", 10) || 50),
  );
  const { data, error } = await getSupabaseAdmin()
    .from("scrape_runs")
    .select("*")
    .order("started_at", { ascending: false })
    .limit(limit);
  if (error) return jsonError("db_error", error.message, 500);
  return jsonOk({ runs: data });
}
