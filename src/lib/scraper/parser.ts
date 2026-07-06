import * as cheerio from "cheerio";
import type { Cheerio } from "cheerio";
import type { AnyNode } from "domhandler";
import type { FieldRule, SourceConfig } from "@/lib/types";

export interface ParseResult {
  items: Record<string, string>[];
  nextUrl: string | null;
}

function extractField($el: Cheerio<AnyNode>, rule: FieldRule): string {
  const target = rule.selector ? $el.find(rule.selector).first() : $el;
  const raw = rule.attr ? (target.attr(rule.attr) ?? "") : target.text();
  return rule.trim === false ? raw : raw.trim();
}

/**
 * Parses HTML into normalized records according to the source configuration.
 * Also resolves the "next page" URL when pagination is configured.
 */
export function parseHtml(
  html: string,
  config: SourceConfig,
  currentUrl: string,
): ParseResult {
  const $ = cheerio.load(html);
  const items: Record<string, string>[] = [];

  $(config.itemSelector).each((_i, el) => {
    const $el = $(el);
    const record: Record<string, string> = {};
    for (const [field, rule] of Object.entries(config.fields)) {
      record[field] = extractField($el, rule);
    }
    items.push(record);
  });

  let nextUrl: string | null = null;
  if (config.pagination) {
    const href = $(config.pagination.nextSelector)
      .first()
      .attr(config.pagination.attr ?? "href");
    if (href) nextUrl = new URL(href, currentUrl).toString();
  }

  return { items, nextUrl };
}
