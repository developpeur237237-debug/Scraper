type RequiredServerVar =
  | "SUPABASE_URL"
  | "SUPABASE_SERVICE_ROLE_KEY"
  | "API_TOKEN";

/**
 * Reads a required server-side environment variable, throwing a clear error
 * when it is missing. Never call this at module top-level so that `next build`
 * does not fail when secrets are absent.
 */
export function requireEnv(name: RequiredServerVar): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Variable d'environnement manquante: ${name}. Voir .env.example.`,
    );
  }
  return value;
}

export function optionalEnv(name: string): string | undefined {
  return process.env[name] || undefined;
}
