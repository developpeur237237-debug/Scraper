import type { NextRequest } from "next/server";
import { optionalEnv, requireEnv } from "@/lib/env";

/**
 * Verifies the `Authorization: Bearer <API_TOKEN>` header against `API_TOKEN`.
 * Returns true when authorized.
 */
export function isAuthorized(request: NextRequest): boolean {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  return token.length > 0 && token === requireEnv("API_TOKEN");
}

/**
 * Verifies a Vercel Cron request via the `Authorization: Bearer <CRON_SECRET>`
 * header. Falls back to the API token when `CRON_SECRET` is not configured.
 */
export function isCronAuthorized(request: NextRequest): boolean {
  const cronSecret = optionalEnv("CRON_SECRET");
  if (!cronSecret) return isAuthorized(request);
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  return token === cronSecret;
}
