# mcp-model-prices

**Official AI model prices, inside your AI coding tool** — an MCP server that lets Claude Code / Cursor look up vendor list prices and estimate monthly token costs without leaving the editor.

![mcp-model-prices](assets/hero.png)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/XiangfanXu/mcp-model-prices?style=social)](https://github.com/XiangfanXu/mcp-model-prices/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/XiangfanXu/mcp-model-prices)](https://github.com/XiangfanXu/mcp-model-prices/commits)
[![Node 18+](https://img.shields.io/badge/Node-18%2B-green.svg)](https://nodejs.org)
[![MCP](https://img.shields.io/badge/MCP-server-purple.svg)](https://modelcontextprotocol.io)

Covered: **23 models** from Anthropic, OpenAI, Google, DeepSeek, xAI, Mistral AI and Alibaba (Qwen). Prices are official vendor list prices in USD per 1M tokens, checked **2026-12-21** against each vendor's official pricing page — the source URL is returned with every lookup.

## ⚡ Quick Start

Requires Node.js 18+. No API key, no account, no network calls — price data ships in `data/models.json`.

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

Then just ask: *"What would Claude Opus cost at 20M input and 5M output tokens a month?"*

## Tools

| Tool | What it does |
|---|---|
| `list_models` | List covered models with official input/output prices; optional `vendor` filter |
| `get_model_price` | Official price, cached-input price, context window, pricing notes and source URL for one model |
| `estimate_cost` | Monthly cost at official list price vs a YQI AI estimate (official × multiplier, default 0.67) |

Example: `estimate_cost` for 20M input + 5M output → official list **$180.00/month**; YQI AI estimate (×0.67, estimate only) **$120.60/month**. Interactive version: https://ai-api-cost-calc.pages.dev/

## Why

- **Stop guessing your AI bill** — ask your coding tool, get vendor-sourced numbers
- **Verifiable** — every price carries its official source URL and check date
- **Zero friction** — no key, no signup, works offline
- **Compare before you commit** — official price vs gateway estimate side by side

## From source

```bash
git clone https://github.com/XiangfanXu/mcp-model-prices.git
cd mcp-model-prices
npm install && npm run build
node dist/index.js   # stdio MCP server
npm test             # smoke test: lists tools and calls all three
```

## FAQ

**Are these prices official?** Yes — vendor list prices, checked 2026-12-21, source URL returned per lookup.
**Do I need an account?** No. The server makes no network calls.
**What is the YQI AI estimate?** Official price × multiplier (default 0.67). Estimate only — actual pricing is shown after sign-up.
**Which clients work?** Any MCP client: Claude Code, Cursor, and others supporting stdio MCP servers.

## About YQI AI

Operated by **YQI AI** (Lionlink Technology Limited) — an AI API gateway: 62 models behind one API key and one base URL (`https://api.yqiai.ai/v1`), pay-as-you-go from ¥10, unused balance refundable, packages from ¥99 with no auto-renewal. Join QQ group **1036990067** for $10 trial credit. **Overseas users only** (outside mainland China).

Sign up: https://api.yqiai.ai?utm_source=github&utm_medium=readme&utm_campaign=mcp
Cost calculator: https://ai-api-cost-calc.pages.dev/

Not affiliated with Anthropic, OpenAI, Google, DeepSeek, xAI, Mistral AI or Alibaba. Model names are trademarks of their respective owners.

## Related

- [yqiai-examples](https://github.com/XiangfanXu/yqiai-examples) — Claude Code / Cursor / SDK integration examples
- [yqiai-skills](https://github.com/XiangfanXu/yqiai-skills) — self-media skills for AI agents

## License

MIT
