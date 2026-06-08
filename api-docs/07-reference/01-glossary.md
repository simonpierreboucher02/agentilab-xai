# Glossary

> Definitions of terms used throughout the xAI Grok API documentation.

## A

**Agent Tools** — Server-side tools (`web_search`, `x_search`, `code_interpreter`, collections search) that xAI executes on its own servers. You declare them; Grok runs the loop and returns a cited answer. The modern replacement for deprecated Live Search.

**Alias** — A friendly model name (e.g. `grok-4.20-non-reasoning-latest`) that resolves to a specific dated model build. Listed in `aliases` on `/v1/language-models`.

**Anthropic-compatible** — The `/v1/messages` endpoint accepts Anthropic Messages-style requests, so the Anthropic SDK works against xAI (base URL `https://api.x.ai`).

## B

**Base URL** — The API root. `https://api.x.ai/v1` for OpenAI-style endpoints; `https://api.x.ai` for the Anthropic SDK.

**Bearer token** — The auth scheme: `Authorization: Bearer <key>`.

## C

**Cached tokens** — Input tokens served from cache at a discount (`cached_prompt_text_token_price`). Reported in `usage.prompt_tokens_details.cached_tokens`.

**Code Interpreter** — An Agent Tool that runs Python in a sandbox.

**Context window** — Max tokens (input + output) a model handles per request. Up to 1,000,000 for `grok-4.3`.

**`cost_in_usd_ticks`** — The exact billed cost of a request, in integer USD "ticks", on `usage`.

## F

**`finish_reason`** — Why generation stopped: `stop`, `length`, `tool_calls`, `content_filter`.

**Function calling / tools** — You define functions in `tools`; the model returns `tool_calls`; you execute and feed results back.

## G

**Grok** — xAI's model family (e.g. `grok-4.3`, Grok Imagine media models).

**Grok Imagine** — xAI's image/video generation models (`grok-imagine-image`, `grok-imagine-video`).

## L

**Live Search** — **Deprecated** feature (`search_parameters`) for web/X search. Replaced by Agent Tools.

**`long_context_threshold`** — Token count above which long-context pricing applies.

## M

**Messages API** — The Anthropic-compatible endpoint `/v1/messages`.

**MCP (Model Context Protocol)** — Open standard for exposing tools/resources to LLM apps; bridge MCP tools into xAI function calling.

**Modalities** — Input/output types: `input_modalities: ["text","image"]`, `output_modalities: ["text"]` (or `["image"]` for image models).

## N

**`num_sources_used`** — Number of sources consulted by Agent Tool searches, on `usage`.

## O

**OpenAI-compatible** — `/v1/chat/completions` and `/v1/responses` accept OpenAI-style requests; the OpenAI SDK works with `base_url="https://api.x.ai/v1"`.

## P

**Prompt caching** — Automatic caching of repeated prompt prefixes, billed cheaply.

## R

**RPM / TPM** — Requests-per-minute / tokens-per-minute rate limits (per model, per tier).

**Reasoning** — Grok 4.x internal multi-step thinking. Controlled by `reasoning_effort` (`low`/`high`); exposed via `reasoning_content`.

**`reasoning_content`** — The model's reasoning trace in the response message.

**`reasoning_tokens`** — Tokens spent reasoning (billed as output), in `completion_tokens_details`.

**Responses API** — `/v1/responses`; returns `output[]` of `reasoning` + `message` items.

## S

**`search_price`** — Per-search/per-source price for Agent Tools.

**SSE (Server-Sent Events)** — The `data:`-line streaming format used when `stream: true`.

**Structured outputs** — Forcing typed JSON via `response_format` (json_schema / json_object).

**`system_fingerprint`** — Backend configuration fingerprint on responses.

## T

**Tier** — Rate-limit level determined by cumulative spend (T0–T4, Enterprise). Auto-upgrades; never downgrades.

**Ticks** — Integer USD sub-units used for prices and `cost_in_usd_ticks`.

**Tokenize** — Splitting text into tokens; see `/v1/tokenize-text`.

**`tool_choice`** — Controls tool selection: `auto`, `none`, `required`, or a specific function.

## X

**X Search** — An Agent Tool that searches posts/users/threads on X.

**xAI** — The company; provider of the Grok API.

## Related

- [FAQ](02-faq.md)
- [All endpoints](../02-api-reference/16-all-endpoints.md)
