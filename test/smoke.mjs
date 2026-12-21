// Smoke test: spawn the server over stdio with the official MCP client,
// list tools, and call each of the three tools once.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const transport = new StdioClientTransport({
  command: "node",
  args: [join(root, "dist", "index.js")],
});
const client = new Client({ name: "smoke-test", version: "0.1.0" });
await client.connect(transport);

const { tools } = await client.listTools();
console.log("TOOLS:", tools.map((t) => t.name).join(", "));

const list = await client.callTool({
  name: "list_models",
  arguments: { vendor: "Anthropic" },
});
console.log("\n--- list_models(Anthropic) ---");
console.log(list.content[0].text);

const price = await client.callTool({
  name: "get_model_price",
  arguments: { model: "claude-opus-5-5" },
});
console.log("\n--- get_model_price(claude-opus-5-5) ---");
console.log(price.content[0].text);

const est = await client.callTool({
  name: "estimate_cost",
  arguments: {
    model: "Claude Opus 5.5",
    monthly_input_tokens: 20_000_000,
    monthly_output_tokens: 5_000_000,
  },
});
console.log("\n--- estimate_cost(Opus 5.5, 20M in / 5M out) ---");
console.log(est.content[0].text);
console.log("structured:", JSON.stringify(est.structuredContent));

// Expected: official = 20*4 + 5*20 = $180; estimate = 180*0.67 = $120.60
const sc = est.structuredContent;
if (sc.official_monthly_usd !== 180 || sc.yqiai_estimate_monthly_usd !== 120.6) {
  console.error("\nFAIL: estimate math mismatch", sc);
  process.exit(1);
}
const bad = await client.callTool({
  name: "get_model_price",
  arguments: { model: "no-such-model" },
});
console.log("\n--- get_model_price(unknown) isError:", bad.isError === true, "---");
console.log(bad.content[0].text);

await client.close();
console.log("\nSMOKE TEST PASSED");
