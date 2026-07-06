export type ScrapeMode = "static" | "dynamic";

export type RunStatus = "pending" | "running" | "success" | "error";

/** Declarative configuration describing how to scrape a given source. */
export interface SourceConfig {
  /** Selects the scraping engine. Defaults to "static". */
  mode?: ScrapeMode;
  /** CSS selector matching each record/row on the page. */
  itemSelector: string;
  /** Map of output field name -> extraction rule (relative to itemSelector). */
  fields: Record<string, FieldRule>;
  /** Optional pagination configuration. */
  pagination?: PaginationConfig;
  /** Extra request headers. */
  headers?: Record<string, string>;
  /** Delay between requests in milliseconds (rate limiting). */
  delayMs?: number;
  /** Maximum number of pages to fetch in a single run. */
  maxPages?: number;
}

export interface FieldRule {
  /** CSS selector relative to the item element. Empty = the item itself. */
  selector?: string;
  /** What to read: text content (default), or an attribute value. */
  attr?: string;
  /** Trim whitespace (default true). */
  trim?: boolean;
}

export interface PaginationConfig {
  /** CSS selector for the "next page" link. */
  nextSelector: string;
  /** Attribute holding the URL (default "href"). */
  attr?: string;
}

export type Source = {
  id: string;
  name: string;
  base_url: string;
  config: SourceConfig;
  enabled: boolean;
  created_at: string;
};

export type Item = {
  id: string;
  source_id: string;
  external_id: string | null;
  data: Record<string, unknown>;
  scraped_at: string;
};

export type ScrapeRun = {
  id: string;
  source_id: string | null;
  status: RunStatus;
  items_count: number;
  error: string | null;
  started_at: string;
  finished_at: string | null;
};

/** Minimal typed view of the Supabase schema used by the app. */
export interface Database {
  public: {
    Tables: {
      sources: {
        Row: Source;
        Insert: {
          id?: string;
          name: string;
          base_url: string;
          config?: SourceConfig;
          enabled?: boolean;
          created_at?: string;
        };
        Update: Partial<Source>;
        Relationships: [];
      };
      items: {
        Row: Item;
        Insert: {
          id?: string;
          source_id: string;
          external_id?: string | null;
          data: Record<string, unknown>;
          scraped_at?: string;
        };
        Update: Partial<Item>;
        Relationships: [];
      };
      scrape_runs: {
        Row: ScrapeRun;
        Insert: {
          id?: string;
          source_id?: string | null;
          status?: RunStatus;
          items_count?: number;
          error?: string | null;
          started_at?: string;
          finished_at?: string | null;
        };
        Update: Partial<ScrapeRun>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
