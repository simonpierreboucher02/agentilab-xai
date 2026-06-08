<div align="center">

# xAI (Grok)

### xAI's Grok API behind a single OpenAI-compatible endpoint — chat, reasoning, vision, image generation (Grok Imagine), and tokenization — with typed errors, automatic retries, and strict key redaction.

![Provider](https://img.shields.io/badge/provider-xAI%20(Grok)-6E56CF)
![Docs](https://img.shields.io/badge/docs-53_pages-blue)
![MCP tools](https://img.shields.io/badge/MCP_tools-6-22C55E)
![Skill](https://img.shields.io/badge/skill-3_recipes-F97316)
![API docs](https://img.shields.io/badge/API-✓-success)
![MCP server](https://img.shields.io/badge/MCP-✓-success)
![Agent skill](https://img.shields.io/badge/Skill-✓-success)

</div>

---

> **Author:** [Simon-Pierre Boucher](https://github.com/simonpierreboucher02) · spbou4@icloud.com
> Part of the **[AgentiLab](https://www.agentilab.ai)** provider knowledge base.

**Categories:** AI Model Providers · Image Generation

**Tags:** `llm` `grok` `xai` `openai-compatible` `chat` `reasoning` `vision` `image-generation` `agents`

This repository bundles everything an AI agent (or a developer) needs to use the
**xAI (Grok)** API: human-readable **documentation**, a ready-to-run **MCP server**, and a
packaged **agent skill**.

## 📊 At a glance

| Asset | Contents |
|-------|----------|
| 📚 **API docs** | 53 markdown pages |
| 🔌 **MCP server** | 6 tools · 29 TypeScript files |
| 🧠 **Agent skill** | 3 recipes · 2 prompts |
| 🗂️ **Total files** | 115 |
| 🔑 **Env vars** | `XAI_API_KEY` |
| 🛡️ **Auth** | Bearer token (Authorization header) with an xai- key. |
| 💳 **Pricing** | Usage-based: per-token for language models, per-image for Grok Imagine. |

## 📦 What's inside

### 📚 `api-docs/` — Documentation
Structured, example-rich docs covering overview, getting started, the full API
reference, code examples, agent integrations, production patterns and recipes.
Start at [`api-docs/README.md`](api-docs/README.md).

### 🔌 `mcp/` — Model Context Protocol server
A typed MCP server exposing xAI (Grok) as agent tools:

`xai_chat` · `xai_models` · `xai_image` · `xai_tokenize` · `xai_key` · `xai_request`

Install, configuration and a tools reference live in
[`mcp/README.md`](mcp/README.md) and [`mcp/docs/`](mcp/docs).
Drop-in client config: [`mcp/examples/claude-desktop-config.json`](mcp/examples/claude-desktop-config.json).

### 🧠 `skill/` — Agent skill
A portable skill (recipes, prompts, reference and evaluation tests) that teaches
an agent how to use xAI (Grok) effectively. See [`skill/SKILL.md`](skill/SKILL.md).

## 🚀 Quick start (MCP server)

```bash
cd mcp/server
npm install
cp .env.example .env        # set XAI_API_KEY
npm run build && npm start
```

Then point any MCP client (e.g. Claude Desktop) at the server using the example config.

## 🔗 Links

- 🌐 Website: https://x.ai
- 📖 Official docs: https://docs.x.ai
- 🧪 AgentiLab: https://www.agentilab.ai

## 👤 Author

**Simon-Pierre Boucher**
GitHub: [@simonpierreboucher02](https://github.com/simonpierreboucher02) · Email: spbou4@icloud.com
