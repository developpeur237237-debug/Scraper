import { getSupabaseAdmin } from "@/lib/supabase";
import type { DataQuery } from "@/lib/query";
import type { Item } from "@/lib/types";

export interface ItemsPage {
  items: Item[];
  count: number | null;
}

/** Fetches items applying the shared filters, sorting and pagination. */
export async function fetchItems(query: DataQuery): Promise<ItemsPage> {
  const supabase = getSupabaseAdmin();
  let q = supabase.from("items").select("*", { count: "exact" });

  if (query.source) q = q.eq("source_id", query.source);
  if (query.from) q = q.gte("scraped_at", query.from);
  if (query.to) q = q.lte("scraped_at", query.to);
  if (query.q) {
    // Full-text-ish search over the JSON payload cast to text.
    q = q.filter("data::text", "ilike", `%${query.q}%`);
  }

  q = q.order("scraped_at", { ascending: query.sort === "asc" });

  const fromIdx = (query.page - 1) * query.limit;
  q = q.range(fromIdx, fromIdx + query.limit - 1);

  const { data, error, count } = await q;
  if (error) throw new Error(error.message);
  return { items: data ?? [], count };
}

/** Fetches all matching items (ignoring pagination) for exports. */
export async function fetchAllItems(
  query: Omit<DataQuery, "page" | "limit">,
  hardLimit = 50_000,
): Promise<Item[]> {
  const supabase = getSupabaseAdmin();
  let q = supabase.from("items").select("*");

  if (query.source) q = q.eq("source_id", query.source);
  if (query.from) q = q.gte("scraped_at", query.from);
  if (query.to) q = q.lte("scraped_at", query.to);
  if (query.q) q = q.filter("data::text", "ilike", `%${query.q}%`);

  q = q.order("scraped_at", { ascending: query.sort === "asc" }).limit(
    hardLimit,
  );

  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data ?? [];
}
