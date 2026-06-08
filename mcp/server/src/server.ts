/**
 * MCP server assembly.
 *
 * NOTE: MCP SDK import paths may differ by @modelcontextprotocol/sdk version;
 * adjust imports if your installed version differs.
 *
 * Tool-module convention (followed by src/tools/*):
 *   Each tool module exports a `register(server: McpServer, client:
 *   XaiClient)` function that registers exactly one tool on the provided
 *   server instance. This file imports those `register` functions and invokes
 *   each one.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import type { XaiClient } from "./xai-client.js";
import { logger } from "./logger.js";

import { register as registerChat } from "./tools/xai-chat.js";
import { register as registerModels } from "./tools/xai-models.js";
import { register as registerImage } from "./tools/xai-image.js";
import { register as registerTokenize } from "./tools/xai-tokenize.js";
import { register as registerKey } from "./tools/xai-key.js";
import { register as registerRequest } from "./tools/xai-request.js";

export const SERVER_NAME = "xai-mcp";
export const SERVER_VERSION = "1.0.0";

/**
 * Create and configure an {@link McpServer} with all xAI tools
 * registered against the supplied client.
 */
export function createServer(client: XaiClient): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Each register() attaches one tool to the server.
  registerChat(server, client);
  registerModels(server, client);
  registerImage(server, client);
  registerTokenize(server, client);
  registerKey(server, client);
  registerRequest(server, client);

  logger.info("tools registered", {
    server: SERVER_NAME,
    version: SERVER_VERSION,
    tools: [
      "xai_chat",
      "xai_models",
      "xai_image",
      "xai_tokenize",
      "xai_key",
      "xai_request",
    ],
  });

  return server;
}
