# Links & Resources

> Official xAI links, key endpoints, environment setup, and where to go next.

## Official xAI

| Resource | URL |
|----------|-----|
| Console (keys, billing, limits) | https://console.x.ai |
| Documentation | https://docs.x.ai |
| Models list (docs) | https://docs.x.ai/developers/models |
| Rate limits (docs) | https://docs.x.ai/developers/rate-limits |
| Tools overview (Agent Tools) | https://docs.x.ai/docs/guides/tools/overview |
| Web Search tool (docs) | https://docs.x.ai/developers/tools/web-search |
| Structured outputs (docs) | https://docs.x.ai/docs/guides/structured-outputs |
| xAI API product page | https://x.ai/api |

## API quick reference

```
Base URL (OpenAI dialect):   https://api.x.ai/v1
Base URL (Anthropic SDK):    https://api.x.ai
Auth header:                 Authorization: Bearer $XAI_API_KEY
Key prefix:                  xai-
Default chat model:          grok-4.3
```

### Endpoints

```
POST /v1/chat/completions          # chat (primary)
POST /v1/responses                 # responses API
POST /v1/messages                  # anthropic-compatible
POST /v1/images/generations        # image gen
GET  /v1/models                    # model list + prices
GET  /v1/language-models           # rich text-model metadata
GET  /v1/image-generation-models   # image-model metadata
POST /v1/tokenize-text             # tokenizer
GET  /v1/api-key                   # key metadata
```

## SDKs

| SDK | Install | Base URL |
|-----|---------|----------|
| OpenAI (Python) | `pip install openai` | `https://api.x.ai/v1` |
| OpenAI (Node) | `npm install openai` | `https://api.x.ai/v1` |
| Anthropic (Python) | `pip install anthropic` | `https://api.x.ai` |
| Anthropic (Node) | `npm install @anthropic-ai/sdk` | `https://api.x.ai` |
| HTTP | `requests` / `fetch` | `https://api.x.ai/v1` |

## Environment setup

```bash
export XAI_API_KEY="xai-...your-key..."
```

| Language | Access |
|----------|--------|
| Bash | `$XAI_API_KEY` |
| Python | `os.environ["XAI_API_KEY"]` |
| JS/TS | `process.env.XAI_API_KEY` |

## This documentation

### Start here
- [README / landing](../README.md)
- [What is xAI?](../00-overview/01-what-is-xai.md)
- [Your first request](../01-getting-started/03-first-request.md)

### Reference
- [All endpoints](../02-api-reference/16-all-endpoints.md)
- [Common parameters](../02-api-reference/14-common-parameters.md)
- [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md)

### Build
- [Python examples](../03-code-examples/02-python-examples.md)
- [OpenAI SDK compatibility](../03-code-examples/05-openai-sdk-compatibility.md)
- [Recipes](../06-recipes/01-simple-chat.md)

### Operate
- [Cost control](../05-production-patterns/01-cost-control.md)
- [Rate limits & retries](../05-production-patterns/02-rate-limits-and-retries.md)
- [Security & keys](../05-production-patterns/04-security-and-keys.md)

## AgentiLab fetchable raw base

Raw documents are fetchable under:

```
https://www.agentilab.ai/fetch/xai
```

## Help

- **Errors:** [Troubleshooting](03-troubleshooting.md)
- **Questions:** [FAQ](02-faq.md)
- **Terms:** [Glossary](01-glossary.md)

> **Note:** xAI evolves quickly. When in doubt, the live API (`/v1/models`, `/v1/language-models`) and [docs.x.ai](https://docs.x.ai) are the authoritative sources for current models, pricing, and limits.
