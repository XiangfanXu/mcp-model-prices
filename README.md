# mcp-model-prices

An MCP (Model Context Protocol) server that lets your AI coding tools look up
**official AI model API prices** and estimate monthly token costs — without
leaving Claude Code, Cursor, or any other MCP client.

Covered: 23 models from Anthropic, OpenAI, Google, DeepSeek, xAI, Mistral AI
and Alibaba (Qwen). Prices are official vendor list prices in USD per 1M
tokens, checked **2026-12-21** against each vendor's official pricing page
(the source URL is returned with every lookup).

Operated by **YQI AI** (Lionlink Technology Limited) — https://yqiai.ai
YQI AI serves users **outside mainland China only**.

## Tools

| Tool | What it does |
|---|---|
| `list_models` | List covered models with official input/output prices; optional `vendor` filter |
| `get_model_price` | Official price, cached-input price, context window, pricing notes and source URL for one model |
| `estimate_cost` | Monthly cost at official list price vs a YQI AI estimate (official × multiplier, default 0.67) |

The YQI AI figure in `estimate_cost` is an **estimate only** — actual pricing
is shown after sign-up. Interactive version:
https://ai-api-cost-calc.pages.dev/

## Install

Requires Node.js 18+.

### Claude Code

```bash
claude mcp add model-prices -- npx -y mcp-model-prices
```

### Cursor

Add to `.cursor/mcp.json` (or Cursor Settings → MCP):

```json
{
  "mcpServers": {
    "model-prices": {
      "command": "npx",
      "args": ["-y", "mcp-model-prices"]
    }
  }
}
```

### From source

```bash
git clone <repo-url>
cd mcp-model-prices
npm install
npm run build
node dist/index.js   # stdio MCP server
npm test             # smoke test: lists tools and calls all three
```

No API key or account is needed to use this server. It makes no network
calls; price data ships in `data/models.json`.

## Example

> "What would Claude Opus 5.5 cost at 20M input and 5M output tokens a month?"

`estimate_cost` → official list price **$180.00/month**; YQI AI estimate
(×0.67, estimate only) **$120.60/month**.

## About YQI AI

YQI AI is an AI API gateway: 64 models behind one API key and one base URL
(`https://api.yqiai.ai/v1`), pay-as-you-go from ¥10, unused balance
refundable. **Overseas users only** (outside mainland China).
Sign up: https://api.yqiai.ai?utm_source=mcp
Cost calculator: https://ai-api-cost-calc.pages.dev/

Not affiliated with Anthropic, OpenAI, Google, DeepSeek, xAI, Mistral AI or
Alibaba. Model names are trademarks of their respective owners.

## License

MIT
