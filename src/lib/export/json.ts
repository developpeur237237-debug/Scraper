/** Serializes records to a JSON array string, optionally pretty-printed. */
export function toJson(
  records: Record<string, unknown>[],
  pretty = false,
): string {
  return JSON.stringify(records, null, pretty ? 2 : undefined);
}
