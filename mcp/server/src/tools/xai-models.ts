// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { XaiClient } from "../xai-client.js";
import {
  modelsInputSchema,
  modelsInputRawShape,
} from "../schemas/models.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "List the xAI model catalog. Set `detail` to choose the view:",
  "'basic' (default, GET /models — ids + per-token pricing),",
  "'language' (GET /language-models — input/output modalities, aliases, search price),",
  "or 'image' (GET /image-generation-models — Grok Imagine models).",
  "Use a returned `id` (e.g. 'grok-4.3') as the `model` for xai_chat. This endpoint is FREE.",
].join(" ");

export async function handleModels(client: XaiClient, args: unknown) {
  try {
    const params = validateInput(modelsInputSchema, args, "xai_models");
    const result = await client.models(params.detail);
    return toToolContent(result, `${params.detail} models`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: XaiClient): void {
  server.registerTool(
    "xai_models",
    {
      description: DESCRIPTION,
      inputSchema: modelsInputRawShape,
    },
    (args: unknown) => handleModels(client, args),
  );
}
