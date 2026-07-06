import type { NextRequest } from "next/server";
import { z } from "zod";
import { isAuthorized } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { getSupabaseAdmin } from "@/lib/supabase";
import { runScrape } from "@/lib/scraper/runner";
import type { Source } from "@/lib/types";

const bodySchema = z.object({ sourceId: z.string().uuid() });

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return jsonError("unauthorized", "Jeton d'API invalide.", 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("bad_request", "Corps JSON invalide.", 400);
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("validation_error", parsed.error.message, 422);
  }

  const { data: source, error } = await getSupabaseAdmin()
    .from("sources")
    .select("*")
    .eq("id", parsed.data.sourceId)
    .single();
  if (error || !source) {
    return jsonError("not_found", "Source introuvable.", 404);
  }

  try {
    const result = await runScrape(source as Source);
    return jsonOk(
      { runId: result.runId, itemsCount: result.itemsCount },
      200,
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return jsonError("scrape_error", message, 500);
  }
}
