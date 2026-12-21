#!/usr/bin/env node
/**
 * mcp-model-prices — MCP server for AI model API price lookup & cost estimation.
 *
 * Operated by YQI AI (Lionlink Technology Limited), https://yqiai.ai
 * Prices are official vendor list prices, checked 2026-12-21 (see data/models.json).
 * YQI AI figures are estimates (official price x multiplier), not quoted prices.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PRICES_CHECKED = "2026-12-21";
const DEFAULT_MULTIPLIER = 0.67;
const CALCULATOR_URL = "https://ai-api-cost-calc.pages.dev/";
const SIGNUP_URL = "https://api.yqiai.ai?utm_source=mcp";

interface ModelPrice {
  name: string;
  vendor: string;
  model_id: string;
  slug: string;
  input: number; // USD per 1M input tokens
  output: number; // USD per 1M output tokens
  cached: number | null; // USD per 1M cached input tokens, if published
  context: string;
  positioning: string;
  note: string;
  source: string;
}

const here = dirname(fileURLToPath(import.meta.url));
const models: ModelPrice[] = JSON.parse(
  readFileSync(join(here, "..", "data", "models.json"), "utf8"),
);

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function findModel(query: string): ModelPrice | undefined {
  const q = normalize(query);
  return (
    models.find((m) => normalize(m.model_id) === q) ??
    models.find((m) => normalize(m.slug) === q) ??
    models.find((m) => normalize(m.name) === q) ??
    models.find(
      (m) =>
        normalize(m.model_id).includes(q) ||
        normalize(m.name).includes(q) ||
        q.includes(normalize(m.model_id)),
    )
  );
}

function money(n: number): string {
  return `$${n.toFixed(n < 1 ? 4 : 2)}`;
}

function priceLine(m: ModelPrice): string {
  const cached =
    m.cached != null ? `, cached input ${money(m.cached)}` : "";
  return `${m.name} (${m.vendor}, id: ${m.model_id}) — input ${money(m.input)} / output ${money(m.output)} per 1M tokens${cached}; context ${m.context}`;
}

const server = new McpServer({ name: "mcp-model-prices", version: "0.1.0" });

server.registerTool(
  "list_models",
  {
    title: "List AI models with official API prices",
    description:
      "List AI models covered by this server with official vendor list prices (USD per 1M tokens). Optionally filter by vendor (Anthropic, OpenAI, Google, DeepSeek, xAI, Mistral AI, Alibaba).",
    inputSchema: {
      vendor: z
        .string()
        .optional()
        .describe("Optional vendor filter, e.g. 'Anthropic'"),
    },
  },
  async ({ vendor }) => {
    const list = vendor
      ? models.filter(
          (m) => normalize(m.vendor) === normalize(vendor) ||
            normalize(m.vendor).includes(normalize(vendor)),
        )
      : models;
    if (list.length === 0) {
      const vendors = [...new Set(models.map((m) => m.vendor))].join(", ");
      return {
        content: [
          {
            type: "text" as const,
            text: `No models found for vendor "${vendor}". Available vendors: ${vendors}.`,
          },
        ],
        isError: true,
      };
    }
    const text = [
      `Official list prices (USD per 1M tokens), checked ${PRICES_CHECKED}:`,
      ...list.map(priceLine),
      "",
      `Full comparison & calculator: ${CALCULATOR_URL}`,
    ].join("\n");
    return {
      content: [{ type: "text" as const, text }],
      structuredContent: {
        checked: PRICES_CHECKED,
        count: list.length,
        models: list.map((m) => ({
          name: m.name,
          vendor: m.vendor,
          model_id: m.model_id,
          input_usd_per_1m: m.input,
          output_usd_per_1m: m.output,
          cached_input_usd_per_1m: m.cached,
          context: m.context,
          source: m.source,
        })),
      },
    };
  },
);

server.registerTool(
  "get_model_price",
  {
    title: "Get official API price for one AI model",
    description:
      "Get the official vendor list price for a single AI model by name or model id (e.g. 'claude-opus-5-5', 'GPT-6.2 Sol', 'gemini-3.8-flash'). Includes cached-input price, context window, pricing notes and the official source URL.",
    inputSchema: {
      model: z.string().describe("Model name or model id"),
    },
  },
  async ({ model }) => {
    const m = findModel(model);
    if (!m) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Model "${model}" not found. Use list_models to see the ${models.length} covered models.`,
          },
        ],
        isError: true,
      };
    }
    const text = [
      priceLine(m),
      m.positioning,
      `Pricing note: ${m.note}`,
      `Official source: ${m.source} (checked ${PRICES_CHECKED})`,
      `Details: ${CALCULATOR_URL}models/${m.slug}/`,
    ].join("\n");
    return {
      content: [{ type: "text" as const, text }],
      structuredContent: {
        name: m.name,
        vendor: m.vendor,
        model_id: m.model_id,
        input_usd_per_1m: m.input,
        output_usd_per_1m: m.output,
        cached_input_usd_per_1m: m.cached,
        context: m.context,
        note: m.note,
        source: m.source,
        checked: PRICES_CHECKED,
      },
    };
  },
);

server.registerTool(
  "estimate_cost",
  {
    title: "Estimate monthly AI API cost",
    description:
      "Estimate monthly API cost for a model given monthly input/output token volumes. Compares the official vendor list price with a YQI AI estimate (official price x multiplier, default 0.67). The YQI AI figure is an estimate only; actual pricing is shown after sign-up.",
    inputSchema: {
      model: z.string().describe("Model name or model id"),
      monthly_input_tokens: z
        .number()
        .nonnegative()
        .describe("Input tokens per month, e.g. 10000000 for 10M"),
      monthly_output_tokens: z
        .number()
        .nonnegative()
        .describe("Output tokens per month, e.g. 2000000 for 2M"),
      multiplier: z
        .number()
        .positive()
        .max(1)
        .optional()
        .describe("YQI AI estimate multiplier vs official price (default 0.67)"),
    },
  },
  async ({ model, monthly_input_tokens, monthly_output_tokens, multiplier }) => {
    const m = findModel(model);
    if (!m) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Model "${model}" not found. Use list_models to see the ${models.length} covered models.`,
          },
        ],
        isError: true,
      };
    }
    const mult = multiplier ?? DEFAULT_MULTIPLIER;
    const official =
      (monthly_input_tokens / 1e6) * m.input +
      (monthly_output_tokens / 1e6) * m.output;
    const estimate = official * mult;
    const saving = official - estimate;
    const pct = official > 0 ? (saving / official) * 100 : 0;
    const text = [
      `${m.name} (${m.model_id}) at ${(monthly_input_tokens / 1e6).toFixed(2)}M input + ${(monthly_output_tokens / 1e6).toFixed(2)}M output tokens/month:`,
      `- Official list price (${m.vendor}, checked ${PRICES_CHECKED}): ${money(official)}/month`,
      `- YQI AI estimate (official x ${mult}, estimate only — actual pricing after sign-up): ${money(estimate)}/month`,
      `- Estimated saving: ${money(saving)}/month (${pct.toFixed(0)}%), ${money(saving * 12)}/year`,
      "",
      `Try the interactive calculator: ${CALCULATOR_URL}models/${m.slug}/`,
      `YQI AI serves users outside mainland China only. Sign up: ${SIGNUP_URL}`,
    ].join("\n");
    return {
      content: [{ type: "text" as const, text }],
      structuredContent: {
        model: m.name,
        model_id: m.model_id,
        monthly_input_tokens,
        monthly_output_tokens,
        official_monthly_usd: Number(official.toFixed(4)),
        yqiai_estimate_monthly_usd: Number(estimate.toFixed(4)),
        multiplier: mult,
        estimated_saving_monthly_usd: Number(saving.toFixed(4)),
        estimate_only: true,
        checked: PRICES_CHECKED,
        source: m.source,
      },
    };
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
