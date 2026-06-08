// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { XaiClient } from "../xai-client.js";
import { keyInputSchema, keyInputRawShape } from "../schemas/key.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Retrieve metadata about the current API key (GET /api-key): the REDACTED key,",
  "name, user/team ids, ACLs, and blocked/disabled flags. Takes no parameters.",
  "The full secret is never returned. This endpoint is FREE.",
].join(" ");

export async function handleKey(client: XaiClient, args: unknown) {
  try {
    validateInput(keyInputSchema, args, "xai_key");
    const result = await client.key();
    return toToolContent(result, "api key info");
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: XaiClient): void {
  server.registerTool(
    "xai_key",
    {
      description: DESCRIPTION,
      inputSchema: keyInputRawShape,
    },
    (args: unknown) => handleKey(client, args),
  );
}
