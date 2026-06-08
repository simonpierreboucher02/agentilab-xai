/**
 * Barrel module for all xAI MCP tools.
 *
 * Each tool module exports:
 *   - `handle<Name>(client, args)` — a pure, testable handler that validates
 *     input, calls the xAI client, and returns MCP tool content (or a
 *     redacted `toToolError` result on failure).
 *   - `register(server, client)` — binds the tool onto an McpServer instance.
 *
 * Import the pure handlers from here for unit testing, and the `register`
 * functions (via ./server.ts) when assembling the live server.
 */

export {
  handleChat,
  register as registerChat,
} from "./tools/xai-chat.js";
export {
  handleModels,
  register as registerModels,
} from "./tools/xai-models.js";
export {
  handleImage,
  register as registerImage,
} from "./tools/xai-image.js";
export {
  handleTokenize,
  register as registerTokenize,
} from "./tools/xai-tokenize.js";
export {
  handleKey,
  register as registerKey,
} from "./tools/xai-key.js";
export {
  handleRequest,
  register as registerRequest,
} from "./tools/xai-request.js";
