import { z } from "zod";
import { modelField } from "./common.js";

/**
 * Input schema for the xAI tokenizer (POST /tokenize-text). Returns the token
 * ids for `text` under the tokenizer of `model`.
 */
export const tokenizeInputSchema = z.object({
  text: z
    .string()
    .min(1, "text is required")
    .describe("The text to tokenize."),
  model: modelField(
    "grok-4.3",
    "Model whose tokenizer to use, e.g. 'grok-4.3'.",
  ),
});

export type TokenizeInput = z.infer<typeof tokenizeInputSchema>;
export const tokenizeInputRawShape = tokenizeInputSchema.shape;
