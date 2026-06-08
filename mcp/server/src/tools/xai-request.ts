// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { XaiClient } from "../xai-client.js";
import {
  requestInputSchema,
  requestInputRawShape,
} from "../schemas/request.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Generic xAI request — call ANY xAI v1 endpoint not covered by a dedicated tool.",
  "Provide `path` (segment after the base URL, starting with '/'), optional `method` (default 'GET'),",
  "and optional `body`. The Authorization header is added automatically. Examples:",
  "{ method:'POST', path:'/responses', body:{ model:'grok-4.3', input:'hello' } } for the Responses API;",
  "{ method:'POST', path:'/messages', body:{...} } for the Anthropic-compatible Messages API;",
  "{ method:'GET', path:'/language-models' } for rich model metadata.",
  "Use a dedicated tool when one exists.",
].join(" ");

export async function handleRequest(client: XaiClient, args: unknown) {
  try {
    const params = validateInput(requestInputSchema, args, "xai_request");
    const result = await client.requestEndpoint({
      method: params.method,
      path: params.path,
      ...(params.body !== undefined ? { body: params.body } : {}),
    });
    return toToolContent(result, `${params.method} "${params.path}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: XaiClient): void {
  server.registerTool(
    "xai_request",
    { description: DESCRIPTION, inputSchema: requestInputRawShape },
    (args: unknown) => handleRequest(client, args),
  );
}
