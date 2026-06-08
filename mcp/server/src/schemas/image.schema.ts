import { z } from "zod";
import { modelField } from "./common.js";

/**
 * Input schema for Grok Imagine image generation (POST /images/generations,
 * OpenAI-compatible shape). Extra fields are passed through verbatim.
 */
export const imageInputSchema = z
  .object({
    prompt: z
      .string()
      .min(1, "prompt is required")
      .max(8000, "prompt must be <= 8000 characters")
      .describe("Text description of the image to generate."),
    model: modelField(
      "grok-imagine-image",
      "Image model id: 'grok-imagine-image' (default) or 'grok-imagine-image-quality' (higher quality, costlier).",
    ),
    n: z.coerce
      .number()
      .int("n must be an integer")
      .min(1)
      .max(10)
      .default(1)
      .describe("Number of images to generate (1-10). Defaults to 1."),
    response_format: z
      .enum(["url", "b64_json"])
      .optional()
      .describe(
        "Return images as a hosted 'url' (default) or inline 'b64_json' base64. Optional.",
      ),
  })
  .passthrough();

export type ImageInput = z.infer<typeof imageInputSchema>;
export const imageInputRawShape = imageInputSchema.shape;
