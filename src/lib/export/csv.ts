function escapeCsv(value: unknown): string {
  const str =
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Serializes records to CSV. Columns are the union of all keys found in the
 * records, preserving first-seen order. UTF-8; add a BOM for Excel via `bom`.
 */
export function toCsv(
  records: Record<string, unknown>[],
  options: { bom?: boolean } = {},
): string {
  const columns: string[] = [];
  const seen = new Set<string>();
  for (const record of records) {
    for (const key of Object.keys(record)) {
      if (!seen.has(key)) {
        seen.add(key);
        columns.push(key);
      }
    }
  }

  const lines = [columns.map(escapeCsv).join(",")];
  for (const record of records) {
    lines.push(columns.map((col) => escapeCsv(record[col])).join(","));
  }

  const body = lines.join("\r\n");
  return options.bom ? `\uFEFF${body}` : body;
}
