import { z } from "zod";

const fieldRuleSchema = z.object({
  selector: z.string().optional(),
  attr: z.string().optional(),
  trim: z.boolean().optional(),
});

const paginationSchema = z.object({
  nextSelector: z.string().min(1),
  attr: z.string().optional(),
});

export const sourceConfigSchema = z.object({
  mode: z.enum(["static", "dynamic"]).optional(),
  itemSelector: z.string().min(1),
  fields: z.record(z.string(), fieldRuleSchema),
  pagination: paginationSchema.optional(),
  headers: z.record(z.string(), z.string()).optional(),
  delayMs: z.number().int().nonnegative().optional(),
  maxPages: z.number().int().positive().optional(),
});

export const createSourceSchema = z.object({
  name: z.string().min(1),
  base_url: z.string().url(),
  config: sourceConfigSchema,
  enabled: z.boolean().optional(),
});

export type CreateSourceInput = z.infer<typeof createSourceSchema>;
