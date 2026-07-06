import type { NextRequest } from "next/server";
import { isAuthorized } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { getSupabaseAdmin } from "@/lib/supabase";
import { createSourceSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return jsonError("unauthorized", "Jeton d'API invalide.", 401);
  }
  const { data, error } = await getSupabaseAdmin()
    .from("sources")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return jsonError("db_error", error.message, 500);
  return jsonOk({ sources: data });
}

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

  const parsed = createSourceSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("validation_error", parsed.error.message, 422);
  }

  const { data, error } = await getSupabaseAdmin()
    .from("sources")
    .insert({
      name: parsed.data.name,
      base_url: parsed.data.base_url,
      config: parsed.data.config,
      enabled: parsed.data.enabled ?? true,
    })
    .select()
    .single();
  if (error) return jsonError("db_error", error.message, 500);
  return jsonOk({ source: data }, 201);
}
