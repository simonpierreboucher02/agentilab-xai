import { z } from "zod";

/**
 * Input schema for the xAI models listing. `detail` selects which catalog to
 * return:
 *   - "basic"    → GET /models                  (ids + pricing)
 *   - "language" → GET /language-models         (modalities, aliases, search price)
 *   - "image"    → GET /image-generation-models (Grok Imagine models)
 */
export const modelsInputSchema = z.object({
  detail: z
    .enum(["basic", "language", "image"])
    .default("basic")
    .describe(
      "Which catalog to list: 'basic' (default, /models), 'language' (/language-models, richer metadata), or 'image' (/image-generation-models).",
    ),
});

export type ModelsInput = z.infer<typeof modelsInputSchema>;
export const modelsInputRawShape = modelsInputSchema.shape;
