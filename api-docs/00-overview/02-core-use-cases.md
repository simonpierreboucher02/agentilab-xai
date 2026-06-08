# Core Use Cases

> The most common things developers build on the xAI Grok API, with pointers to the recipes and reference pages that show how.

## 1. Conversational assistants & chatbots

Use `grok-4.3` through `POST /v1/chat/completions` for general chat. Maintain a `messages` array (`system`, `user`, `assistant` turns), stream tokens for responsiveness, and optionally enable reasoning for harder questions.

- Reference: [Chat completions](../02-api-reference/01-chat-completions.md), [Streaming](../02-api-reference/10-streaming.md)
- Recipe: [Simple chat](../06-recipes/01-simple-chat.md)

## 2. Reasoning & complex problem solving

Grok 4.x models reason natively. For math, multi-step logic, code review, or planning, set `reasoning_effort: "high"` and inspect `reasoning_content` plus `reasoning_tokens`.

- Reference: [Reasoning](../02-api-reference/12-reasoning.md)
- Recipe: [Reasoning with Grok](../06-recipes/02-reasoning-with-grok.md)

## 3. Real-time, web-aware answers (Agent Tools)

Need current events, prices, or what's happening on X right now? Enable server-side tools (`web_search`, `x_search`) and Grok runs the search loop for you, returning a cited answer.

> **Note:** The older `search_parameters` "Live Search" feature is **deprecated**. Use the **Agent Tools API** instead.

- Reference: [Agent Tools & Live Search](../02-api-reference/13-agent-tools-and-live-search.md)

## 4. Function calling & autonomous agents

Expose your own functions (`tools` with `type: "function"`), let Grok choose when to call them, execute, and feed results back. Combine with streaming for responsive agents.

- Reference: [Tool use & function calling](../02-api-reference/08-tool-use-and-function-calling.md)
- Integration: [Tool calling](../04-agent-integrations/02-tool-calling.md), [MCP server integration](../04-agent-integrations/04-mcp-server-integration.md)

## 5. Vision & document understanding

Send images via OpenAI-style `image_url` content parts to read screenshots, charts, receipts, diagrams, and photos.

- Reference: [Vision & multimodal](../02-api-reference/11-vision-and-multimodal.md)
- Recipe: [Vision / image understanding](../06-recipes/03-vision-image-understanding.md)

## 6. Structured data extraction

Force valid, typed JSON with `response_format` (JSON Schema). Ideal for parsing emails, invoices, resumes, or any free text into a database row.

- Reference: [Structured outputs](../02-api-reference/09-structured-outputs.md)
- Recipe: [Structured extraction](../06-recipes/05-structured-extraction.md)

## 7. Image generation

Generate images with the Grok Imagine models via `POST /v1/images/generations`. Returns hosted URLs or base64.

- Reference: [Image generation](../02-api-reference/05-image-generation.md)
- Recipe: [Image generation](../06-recipes/04-image-generation.md)

## 8. RAG (retrieval-augmented generation)

Combine your vector store / retriever with Grok's long context window. Grok 4.3 handles up to 1M tokens, so you can stuff large retrieved contexts directly, or use server-side collections search.

- Integration: [RAG with Grok](../04-agent-integrations/05-rag-with-grok.md)

## 9. Drop-in migration from OpenAI / Anthropic

Repoint an existing OpenAI or Anthropic codebase at xAI by changing the base URL and model name.

- Examples: [OpenAI SDK compatibility](../03-code-examples/05-openai-sdk-compatibility.md), [Anthropic SDK compatibility](../03-code-examples/06-anthropic-sdk-compatibility.md)

## 10. Backend services & APIs

Wrap Grok behind your own API so keys stay server-side and you control auth, logging, and cost.

- Example: [Node + Express backend](../03-code-examples/07-node-express-backend.md)

## Use-case → feature matrix

| Use case | Endpoint | Key features |
|----------|----------|--------------|
| Chatbot | `/v1/chat/completions` | streaming, system prompts |
| Reasoning | `/v1/chat/completions` | `reasoning_effort`, `reasoning_content` |
| Web-aware answers | `/v1/chat/completions` | Agent Tools (`web_search`, `x_search`) |
| Agents | `/v1/chat/completions` | function `tools`, `tool_choice` |
| Vision | `/v1/chat/completions` | `image_url` content parts |
| Structured extraction | `/v1/chat/completions` | `response_format` JSON Schema |
| Image gen | `/v1/images/generations` | Grok Imagine |
| RAG | `/v1/chat/completions` | 1M context, collections search |
