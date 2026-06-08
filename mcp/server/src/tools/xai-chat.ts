// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { XaiClient, JsonBody } from "../xai-client.js";
import { chatInputSchema } from "../schemas/chat.schema.js";
import { chatInputRawShape } from "../schemas/chat.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Generate a chat completion with xAI's Grok models via the OpenAI-compatible",
  "Chat Completions API (POST /chat/completions).",
  "Provide `model` (default 'grok-4.3') and EITHER `messages` (a list of {role, content})",
  "OR a single `prompt` string (with optional `system`).",
  "Supports temperature, top_p, max_tokens, reasoning_effort, and OpenAI-style",
  "tools / tool_choice / response_format (passed through verbatim).",
  "Returns the assistant message and token usage. COST NOTE: this makes a real,",
  "BILLED API call — set max_tokens to keep replies short.",
].join(" ");

/**
 * Pure tool handler — validates input, normalizes prompt→messages, calls the
 * client, and returns MCP tool content. Exported for testing.
 */
export async function handleChat(client: XaiClient, args: unknown) {
  try {
    const params = validateInput(chatInputSchema, args, "xai_chat");

    // Normalize the convenience `prompt`/`system` form into `messages`.
    const { prompt, system, ...rest } = params as Record<string, unknown> & {
      prompt?: string;
      system?: string;
      messages?: Array<{ role: string; content: string }>;
    };

    let messages = rest.messages;
    if (!messages || messages.length === 0) {
      messages = [];
      if (typeof system === "string" && system.trim().length > 0) {
        messages.push({ role: "system", content: system });
      }
      messages.push({ role: "user", content: String(prompt) });
    }

    const body: JsonBody = { ...rest, messages };
    const result = await client.chat(body);
    return toToolContent(result, `model "${String(rest.model)}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: XaiClient): void {
  server.registerTool(
    "xai_chat",
    {
      description: DESCRIPTION,
      inputSchema: chatInputRawShape,
    },
    (args: unknown) => handleChat(client, args),
  );
}
