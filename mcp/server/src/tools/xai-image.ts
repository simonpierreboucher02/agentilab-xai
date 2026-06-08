// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { XaiClient, JsonBody } from "../xai-client.js";
import {
  imageInputSchema,
  imageInputRawShape,
} from "../schemas/image.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Generate images with xAI's Grok Imagine (POST /images/generations).",
  "Provide a `prompt` and optionally `model` ('grok-imagine-image' default, or",
  "'grok-imagine-image-quality'), `n` (1-10), and `response_format` ('url' or 'b64_json').",
  "Returns hosted image URL(s) (or base64). COST NOTE: image generation is BILLED per image.",
].join(" ");

export async function handleImage(client: XaiClient, args: unknown) {
  try {
    const params = validateInput(imageInputSchema, args, "xai_image");
    const result = await client.images(params as unknown as JsonBody);
    return toToolContent(result, `prompt "${params.prompt.slice(0, 40)}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: XaiClient): void {
  server.registerTool(
    "xai_image",
    {
      description: DESCRIPTION,
      inputSchema: imageInputRawShape,
    },
    (args: unknown) => handleImage(client, args),
  );
}
