const DEFAULT_USER_AGENT =
  "ScraperBot/1.0 (+https://github.com/developpeur237237-debug/Scraper)";

export interface FetchOptions {
  headers?: Record<string, string>;
  timeoutMs?: number;
}

/**
 * Fetches raw HTML for a static page with a sane User-Agent and timeout.
 * Dynamic (JS-rendered) sources should be handled by an external browser
 * service instead — see `renderDynamic`.
 */
export async function fetchHtml(
  url: string,
  options: FetchOptions = {},
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? 15_000,
  );
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": DEFAULT_USER_AGENT,
        Accept: "text/html,application/xhtml+xml",
        ...options.headers,
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} en récupérant ${url}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Placeholder for dynamic (JS-rendered) scraping. Requires an external
 * headless browser service (e.g. Browserless/ScrapingBee). Configure
 * `SCRAPER_BROWSER_API_KEY` and implement the integration before use.
 */
export async function renderDynamic(url: string): Promise<string> {
  throw new Error(
    `Le mode 'dynamic' n'est pas encore configuré pour ${url}: renseignez un ` +
      "service navigateur (SCRAPER_BROWSER_API_KEY) et implémentez renderDynamic().",
  );
}
