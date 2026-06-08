// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { XaiClient, JsonBody } from "../xai-client.js";
import {
  tokenizeInputSchema,
  tokenizeInputRawShape,
} from "../schemas/tokenize.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Tokenize text with a model's tokenizer (POST /tokenize-text).",
  "Provide `text` and optional `model` (default 'grok-4.3').",
  "Returns the list of token ids (with string fragments). Useful for estimating",
  "prompt size and cost before a chat call. This endpoint is FREE.",
].join(" ");

export async function handleTokenize(client: XaiClient, args: unknown) {
  try {
    const params = validateInput(tokenizeInputSchema, args, "xai_tokenize");
    const result = await client.tokenize(params as unknown as JsonBody);
    return toToolContent(result, `model "${params.model}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: XaiClient): void {
  server.registerTool(
    "xai_tokenize",
    {
      description: DESCRIPTION,
      inputSchema: tokenizeInputRawShape,
    },
    (args: unknown) => handleTokenize(client, args),
  );
}
