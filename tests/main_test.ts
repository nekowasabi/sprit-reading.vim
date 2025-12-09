/**
 * Main module import tests
 * Verifies that all imports resolve correctly for denops environment
 */
import { assertEquals, assertExists } from "https://deno.land/std@0.224.0/assert/mod.ts";

Deno.test("denops_std imports resolve correctly", async () => {
  // Test that denops_std modules can be imported
  const denopsStd = await import("https://deno.land/x/denops_std@v6.5.1/mod.ts");
  assertExists(denopsStd);
});

Deno.test("denops_std/function imports resolve correctly", async () => {
  const fn = await import("https://deno.land/x/denops_std@v6.5.1/function/mod.ts");
  assertExists(fn);
  assertExists(fn.getline);
});

Deno.test("denops_std/variable imports resolve correctly", async () => {
  const v = await import("https://deno.land/x/denops_std@v6.5.1/variable/mod.ts");
  assertExists(v);
  assertExists(v.g);
});

Deno.test("local modules import correctly", async () => {
  const { tokenize, isJapaneseText } = await import("../denops/spritz/tokenizer.ts");
  assertExists(tokenize);
  assertExists(isJapaneseText);

  const { calculateOrp, splitByOrp } = await import("../denops/spritz/orp.ts");
  assertExists(calculateOrp);
  assertExists(splitByOrp);

  const { generateOrpHtml, generateProgressBar } = await import("../denops/spritz/html.ts");
  assertExists(generateOrpHtml);
  assertExists(generateProgressBar);

  const { SpritzEngine } = await import("../denops/spritz/spritzEngine.ts");
  assertExists(SpritzEngine);
});

// Note: main module test skipped because it imports webview which requires native FFI library
// The denops plugin will be tested via Vim/Neovim integration

// Note: webview module test skipped because it requires native FFI library
// Run manual_test_webview.ts to test webview functionality

Deno.test("tokenize function works correctly", async () => {
  const { tokenize } = await import("../denops/spritz/tokenizer.ts");
  const tokens = tokenize("Hello world");
  assertEquals(tokens.length, 2);
  assertEquals(tokens[0].text, "Hello");
});
