/**
 * Gated LIVE integration test for the xAI (Grok) MCP server.
 *
 * WARNING: This script makes REAL, BILLED calls to the xAI API. It is
 * intentionally NOT part of `npm test` so the default suite stays offline,
 * deterministic, and free. The chat call here is kept TINY (max_tokens: 1) to
 * keep cost negligible; the models/key/tokenize calls are FREE. The image call
 * is gated behind XAI_LIVE_IMAGE=1 because it is BILLED per image. Run it
 * explicitly:
 *
 *     XAI_API_KEY=xai-... npm run test:live
 *
 * Behavior:
 *   - If `XAI_API_KEY` is not set, it prints a skip notice and exits 0
 *     (so it is safe to wire into CI without a key).
 *   - With a key set, it runs cheap checks via the tool handlers (models, key,
 *     tokenize, chat), plus a validation-error check and a bad-key redaction
 *     check. Exits 1 on any failure.
 *
 * Run with tsx (no build needed): `npm run test:live`.
 */

import { loadConfig } from "../src/config.js";
import { XaiClient } from "../src/xai-client.js";
import {
  handleModels,
  handleKey,
  handleTokenize,
  handleChat,
  handleImage,
} from "../src/tools.js";

const KEY = process.env.XAI_API_KEY;

if (!KEY) {
  console.log(
    "test:live SKIPPED - XAI_API_KEY is not set. " +
      "Set it to run live API checks: XAI_API_KEY=xai-... npm run test:live",
  );
  process.exit(0);
}

let pass = 0;
let fail = 0;

function ok(label: string, cond: boolean, detail = ""): void {
  if (cond) {
    console.log(`  [PASS] ${label} ${detail}`.trimEnd());
    pass++;
  } else {
    console.log(`  [FAIL] ${label} ${detail}`.trimEnd());
    fail++;
  }
}

function noLeak(label: string, payload: unknown): void {
  if (KEY && JSON.stringify(payload).includes(KEY)) {
    console.log(`  [FAIL] ${label}: API KEY LEAKED INTO OUTPUT`);
    fail++;
  }
}

function textOf(result: { content?: Array<{ text?: string }> }): string {
  return result?.content?.[0]?.text ?? "";
}

async function main(): Promise<void> {
  const cfg = loadConfig();
  const client = new XaiClient(cfg);

  console.log("\n=== 1) xai_models (free) ===");
  {
    const r = await handleModels(client, {});
    const t = textOf(r);
    ok("isError falsy", !r.isError);
    if (!r.isError) {
      const d = JSON.parse(t) as { data?: unknown[] };
      ok("data is array", Array.isArray(d.data), `(${d.data?.length ?? "n/a"})`);
    } else {
      ok("error path exercised", true, `(${t.slice(0, 80)})`);
    }
    noLeak("models", r);
  }

  console.log("\n=== 2) xai_models detail=image (free) ===");
  {
    const r = await handleModels(client, { detail: "image" });
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 60)})`);
    noLeak("models-image", r);
  }

  console.log("\n=== 3) xai_key (free) ===");
  {
    const r = await handleKey(client, {});
    const t = textOf(r);
    ok("isError falsy", !r.isError, `(${t.slice(0, 80)})`);
    ok("full key not present", !t.includes(KEY as string));
    noLeak("key", r);
  }

  console.log("\n=== 4) xai_tokenize (free) ===");
  {
    const r = await handleTokenize(client, { text: "Hello world" });
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 60)})`);
    noLeak("tokenize", r);
  }

  console.log("\n=== 5) xai_chat (max_tokens: 1) ===");
  {
    const r = await handleChat(client, {
      prompt: "hi",
      max_tokens: 1,
    });
    const t = textOf(r);
    ok("isError falsy", !r.isError, `(${t.slice(0, 80)})`);
    noLeak("chat", r);
  }

  console.log("\n=== 6) validation error (no API call) ===");
  {
    const r = await handleChat(client, {} as unknown as { messages: [] });
    ok("isError true when neither messages nor prompt given", r.isError === true);
    noLeak("validation-error", r);
  }

  console.log("\n=== 7) bad API key -> error, key redacted ===");
  {
    const bad = new XaiClient({
      ...cfg,
      apiKey: "xai-totally-invalid-key-0000000000000000",
      maxRetries: 0,
    });
    const r = await handleChat(bad, { prompt: "hi", max_tokens: 1 });
    const t = textOf(r);
    ok("isError true on bad key", r.isError === true);
    ok(
      "invalid key redacted",
      !t.includes("xai-totally-invalid-key-0000000000000000"),
    );
  }

  if (process.env.XAI_LIVE_IMAGE === "1") {
    console.log("\n=== 8) xai_image (BILLED) ===");
    const r = await handleImage(client, {
      prompt: "a small red cube on a white background",
      n: 1,
    });
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 60)})`);
    noLeak("image", r);
  } else {
    console.log("\n=== 8) xai_image SKIPPED (set XAI_LIVE_IMAGE=1 to run; BILLED) ===");
  }

  console.log(`\n======== RESULT: ${pass} passed, ${fail} failed ========`);
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("live test crashed:", err?.message ?? err);
  process.exit(1);
});
