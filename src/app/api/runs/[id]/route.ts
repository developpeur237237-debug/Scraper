import type { NextRequest } from "next/server";
import { isAuthorized } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  if (!isAuthorized(request)) {
    return jsonError("unauthorized", "Jeton d'API invalide.", 401);
  }
  const { id } = await ctx.params;
  const { data, error } = await getSupabaseAdmin()
    .from("scrape_runs")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return jsonError("not_found", error.message, 404);
  return jsonOk({ run: data });
}
