# MCP directory submissions — mcp-model-prices

Researched 2026-12-21. **Nothing submitted yet**: every viable channel needs
a public GitHub repo and/or an account login first (see blockers at bottom).
No paid listings (zero-spend rule).

## Listing copy (reuse everywhere)

- **Name:** mcp-model-prices
- **Tagline:** Look up official AI model API prices and estimate monthly token costs, inside your AI coding tool.
- **Description:** MCP server with official list prices for 23 AI models (Anthropic, OpenAI, Google, DeepSeek, xAI, Mistral AI, Alibaba Qwen), checked 2026-12-21 against vendor pricing pages. Tools: `list_models`, `get_model_price`, `estimate_cost` (official price vs YQI AI estimate). No API key needed, no network calls. Operated by YQI AI (yqiai.ai), overseas users only.
- **Tags:** pricing, llm, api-cost, claude, gpt, gemini, developer-tools
- **Install:** `npx -y mcp-model-prices` (after npm publish) / Claude Code: `claude mcp add model-prices -- npx -y mcp-model-prices`
- **Website:** https://ai-api-cost-calc.pages.dev/
- **Sign-up link (utm):** https://api.yqiai.ai?utm_source=mcp

## Channels

### 1. Official MCP Registry — registry.modelcontextprotocol.io (free, do first)
- Metadata-only registry; other directories (Glama etc.) sync from it.
- Flow: publish npm package first (package.json already carries
  `"mcpName": "ai.yqiai/model-prices"`), then `mcp-publisher login` +
  `mcp-publisher publish` using the prepared `server.json` in this folder.
- Namespace `ai.yqiai/*` = reverse DNS of yqiai.ai; prove ownership via DNS
  TXT record or `https://yqiai.ai/.well-known/mcp-registry-auth` file.
  Alternative: `io.github.<username>/*` via GitHub login (rename in
  server.json + package.json mcpName if this route is chosen).
- Description limit 100 chars — current server.json description is 76 chars.
- Status: **blocked** — needs npm publish (npm account) + domain/GitHub auth.

### 2. Glama — glama.ai/mcp/servers (free)
- Add MCP Server form: public GitHub repo URL + name + short description;
  sign-in required (GitHub/Google/Discord/email). Glama builds the server
  (Dockerfile prepared in this folder), indexes tools, scores quality.
  Also auto-syncs hourly from the official registry once listed there.
- A Glama listing is a prerequisite for awesome-mcp-servers (below).
- Status: **blocked** — needs public GitHub repo + Glama sign-in.

### 3. Smithery — smithery.ai (free)
- Local stdio servers now publish as an MCPB bundle (`.mcpb` zip with
  manifest.json) via `npx -y @smithery/cli publish ./<pkg>.mcpb -n <namespace>/<name>`
  after `smithery login` (browser OAuth), or upload at smithery.ai/new.
  The old smithery.yaml flow is gone. Remote-URL publishing needs a hosted
  Streamable HTTP endpoint (we don't have one; stdio only).
- Status: **blocked** — needs Smithery account login; bundle can be packed
  once npm package is published.

### 4. mcp.so — mcp.so/submit (paid only as of Dec 2026 checks — SKIP)
- Multiple Dec 2026 checks report the submit form shows only a paid option
  ($39–69 one-time, sources disagree on amount; free route unconfirmed /
  possibly sign-in only). Needs GitHub repo URL either way.
- Status: **skipped** under zero-spend rule; revisit only if a free route
  is confirmed after sign-in.

### 5. awesome-mcp-servers (punkpeye) — GitHub PR (free)
- Requires an existing Glama listing first. Entry format follows the repo's
  CONTRIBUTING (name, Glama link, one-line description).
- Status: **blocked** — needs Glama listing + GitHub account for PR.

### 6. Others noted (free, lower priority)
- MCP.Directory: submit GitHub URL, reviewed ~24h; also auto-discovers
  from official registry.
- PulseMCP, cursor.directory, Cline marketplace, mcpservers.org: accept
  local/stdio servers, mostly GitHub-repo based.
- Status: all **blocked** on public GitHub repo.

## Blockers / next steps (in order)

1. **GitHub**: create public repo (e.g. `mcp-model-prices`) under the
   project's GitHub account and push this folder. ← unlocks Glama, mcp.so
   form, awesome list, MCP.Directory.
2. **npm**: publish package (`npm publish`, name `mcp-model-prices`
   verified unregistered on 2026-12-21). ← unlocks npx install + official
   registry.
3. **Official registry**: `mcp-publisher login dns|http|github` +
   `mcp-publisher publish` with prepared `server.json`.
4. **Glama**: Add MCP Server with repo URL (or wait for registry sync),
   then claim listing.
5. **Smithery**: pack MCPB bundle, `smithery login`, publish.
6. **awesome-mcp-servers**: PR after Glama listing is live.

Accounts/logins above are the user's to provide; do not register accounts
on his behalf.
