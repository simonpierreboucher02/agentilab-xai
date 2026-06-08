import { z } from "zod";
import { modelField, temperatureField } from "./common.js";

/** A single chat message. Content is accepted as a string. */
const messageSchema = z.object({
  role: z
    .enum(["system", "user", "assistant", "tool"])
    .describe("Message role: system, user, assistant, or tool."),
  content: z.string().describe("Message text content."),
});

/**
 * Base object for the xAI Chat Completions endpoint (POST /chat/completions,
 * OpenAI-compatible). Provide EITHER `messages` (full control) OR a simple
 * `prompt` string (a single user turn, optionally with `system`). Extra fields
 * are passed through to the API verbatim (e.g. `tools`, `tool_choice`,
 * `response_format`, `stop`, `seed`).
 */
const chatObject = z
  .object({
    model: modelField(
      "grok-4.3",
      "xAI model id, e.g. 'grok-4.3' (recommended default), 'grok-4.20-non-reasoning-latest', or any id from xai_models.",
    ),
    messages: z
      .array(messageSchema)
      .min(1)
      .optional()
      .describe(
        "Conversation messages, in order. Provide this OR `prompt`. Takes precedence over `prompt`.",
      ),
    prompt: z
      .string()
      .min(1)
      .optional()
      .describe(
        "Convenience single user message. Used only when `messages` is omitted.",
      ),
    system: z
      .string()
      .optional()
      .describe(
        "Optional system instruction prepended when using `prompt`. Ignored if `messages` is provided.",
      ),
    max_tokens: z.coerce
      .number()
      .int("max_tokens must be an integer")
      .min(1, "max_tokens must be >= 1")
      .default(1024)
      .describe("Maximum number of tokens to generate. Defaults to 1024."),
    temperature: temperatureField(),
    top_p: z.coerce
      .number()
      .min(0)
      .max(1)
      .optional()
      .describe("Nucleus sampling probability mass 0-1. Optional."),
    reasoning_effort: z
      .enum(["low", "high"])
      .optional()
      .describe(
        "Reasoning depth for Grok reasoning models: 'low' (faster/cheaper) or 'high'. Optional.",
      ),
    stream: z
      .boolean()
      .optional()
      .describe(
        "Whether to stream. Ignored by this tool (always aggregated). Optional.",
      ),
  })
  .passthrough();

/** Full input schema with the prompt-or-messages cross-field check. */
export const chatInputSchema = chatObject.refine(
  (v) => (v.messages && v.messages.length > 0) || !!v.prompt,
  { message: "Provide either `messages` (non-empty) or `prompt`." },
);

export type ChatInput = z.infer<typeof chatInputSchema>;
// Expose the inner object shape for the MCP raw input schema (the refined
// schema is a ZodEffects and has no `.shape`).
export const chatInputRawShape = chatObject.shape;
