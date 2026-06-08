# Troubleshooting

> Symptoms, causes, and fixes for the most common xAI API problems.

## Authentication

### 401 Unauthorized

**Cause:** Missing, malformed, or wrong API key.

**Fix:**
- Confirm the header is exactly `Authorization: Bearer xai-...`.
- Ensure `XAI_API_KEY` is set in the running process (`echo $XAI_API_KEY`).
- No leading/trailing whitespace or quotes in the value.
- Verify with `curl https://api.x.ai/v1/api-key -H "Authorization: Bearer $XAI_API_KEY"`.

### 403 Forbidden

**Cause:** Key blocked/disabled, team blocked, or ACL restriction.

**Fix:** Check `GET /v1/api-key` for `api_key_blocked`, `api_key_disabled`, `team_blocked`. Resolve billing or create a new key. See [API key info](../02-api-reference/07-api-key-info.md).

## Request errors

### 400 Bad Request / deserialize error

**Cause:** Malformed JSON or invalid parameters.

**Fix:**
- Validate JSON (no trailing commas, correct quoting).
- Ensure `model` and `messages` are present.
- Check parameter ranges (e.g. `temperature` 0–2).
- For tools, ensure each `tool` message follows an assistant turn that has matching `tool_calls`.
- For structured outputs, validate your JSON Schema.

### 404 Not Found

**Cause:** Wrong endpoint path or unknown/retired model.

**Fix:**
- Confirm the path (`/v1/chat/completions`, not `/chat/completions`).
- Verify the model exists via `GET /v1/models`; old names may be retired.

### Context length exceeded

**Cause:** Input + output exceeds the model's context window.

**Fix:** Trim/summarize history, chunk inputs, or use a larger-context model. Count tokens with [`/v1/tokenize-text`](../02-api-reference/06-tokenize-text.md).

## Rate limiting

### 429 Too Many Requests

**Cause:** Exceeded RPM or TPM for your tier.

**Fix:**
- Respect `Retry-After`; otherwise exponential backoff + jitter.
- Throttle client-side concurrency below your limits.
- Spread bursty load; upgrade tier by spending.
See [Rate limits & retries](../05-production-patterns/02-rate-limits-and-retries.md).

## Server errors

### 500 / 502 / 503 / 504

**Cause:** Transient xAI-side issue or timeout.

**Fix:** Retry with backoff. Add a circuit breaker and fallback. See [Reliability & fallback](../05-production-patterns/03-reliability-and-fallback.md).

## Streaming issues

### Garbled or merged chunks

**Cause:** Not buffering partial SSE lines; packets split mid-line.

**Fix:** Accumulate into a buffer, split on `\n`, keep the trailing partial line. See [Streaming](../02-api-reference/10-streaming.md).

### Tool-call arguments are invalid JSON while streaming

**Cause:** Parsing `delta.tool_calls.arguments` before all chunks arrive.

**Fix:** Accumulate arguments by `tool_calls` **index** across chunks, then `JSON.parse` once complete. See [Streaming agents](../04-agent-integrations/03-streaming-agents.md).

### Stream never ends

**Fix:** Handle the terminal `data: [DONE]` and set a timeout for idle streams.

## Tool / function calling

### Model never calls my tool

**Fix:** Improve the `description` and parameter docs; set `tool_choice: "required"` or force the specific function; ensure the prompt actually needs it.

### "tool message without tool_calls" error

**Fix:** Append the assistant message **with** its `tool_calls` to `messages` before appending the `tool` result messages.

## Structured outputs

### Output isn't valid JSON / wrong shape

**Fix:** Use `response_format` json_schema with `strict: true` and `additionalProperties: false`; lower `temperature` to 0; remove conflicting "answer in prose" instructions.

## Vision

### Image not understood / error

**Fix:** Verify the model lists `"image"` in `input_modalities`; use a correct data URL (`data:image/jpeg;base64,...`); ensure the URL is publicly reachable; downscale very large images.

## Cost surprises

### Bills higher than expected

**Cause:** Reasoning tokens (billed as output), large outputs, search tools, or low cache hit rate.

**Fix:** Cap `max_tokens`, lower `reasoning_effort`, maximize cache hits (stable prefix), use search tools sparingly, log `cost_in_usd_ticks`. See [Cost control](../05-production-patterns/01-cost-control.md).

## Diagnostic checklist

- [ ] `GET /v1/api-key` returns 200 and not blocked.
- [ ] `GET /v1/models` lists your model.
- [ ] Request JSON validates; required fields present.
- [ ] Sensible `max_tokens` and `reasoning_effort`.
- [ ] Retries/backoff for 429/5xx.
- [ ] Logging `cost_in_usd_ticks` and token usage.

## Related

- [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md)
- [FAQ](02-faq.md)
- [Reliability & fallback](../05-production-patterns/03-reliability-and-fallback.md)
