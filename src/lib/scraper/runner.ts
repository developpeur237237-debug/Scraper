import { getSupabaseAdmin } from "@/lib/supabase";
import { fetchHtml, renderDynamic } from "@/lib/scraper/fetcher";
import { parseHtml } from "@/lib/scraper/parser";
import type { Source } from "@/lib/types";

const DEFAULT_MAX_PAGES = 10;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface RunResult {
  runId: string;
  itemsCount: number;
}

/**
 * Executes a full scrape for a source: fetches (and paginates), parses,
 * upserts items with deduplication, and records the run in `scrape_runs`.
 */
export async function runScrape(source: Source): Promise<RunResult> {
  const supabase = getSupabaseAdmin();
  const config = source.config;
  const mode = config.mode ?? "static";
  const maxPages = config.maxPages ?? DEFAULT_MAX_PAGES;

  const { data: run, error: runError } = await supabase
    .from("scrape_runs")
    .insert({ source_id: source.id, status: "running", items_count: 0 })
    .select()
    .single();
  if (runError || !run) {
    throw new Error(`Impossible de créer le run: ${runError?.message}`);
  }

  let itemsCount = 0;
  try {
    let url: string | null = source.base_url;
    let page = 0;
    while (url && page < maxPages) {
      const html =
        mode === "dynamic" ? await renderDynamic(url) : await fetchHtml(url, {
          headers: config.headers,
        });
      const { items, nextUrl } = parseHtml(html, config, url);

      if (items.length > 0) {
        const rows = items.map((data) => ({
          source_id: source.id,
          external_id:
            typeof data.id === "string" && data.id.length > 0 ? data.id : null,
          data,
        }));
        const { error: upsertError } = await supabase
          .from("items")
          .upsert(rows, {
            onConflict: "source_id,external_id",
            ignoreDuplicates: false,
          });
        if (upsertError) throw new Error(upsertError.message);
        itemsCount += rows.length;
      }

      url = nextUrl;
      page += 1;
      if (url && config.delayMs) await sleep(config.delayMs);
    }

    await supabase
      .from("scrape_runs")
      .update({
        status: "success",
        items_count: itemsCount,
        finished_at: new Date().toISOString(),
      })
      .eq("id", run.id);

    return { runId: run.id, itemsCount };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await supabase
      .from("scrape_runs")
      .update({
        status: "error",
        error: message,
        items_count: itemsCount,
        finished_at: new Date().toISOString(),
      })
      .eq("id", run.id);
    throw err;
  }
}
