/**
 * Browser module tests
 */
import { assertEquals, assertStringIncludes } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  generateSelfContainedHtml,
  type TokenData,
  type SpritzHtmlConfig,
} from "../denops/spritz/html.ts";

const createTokens = (): TokenData[] => [
  { text: "Hello", orpIndex: 1 },
  { text: "world", orpIndex: 1 },
  { text: "programming", orpIndex: 3 },
];

const defaultConfig: SpritzHtmlConfig = {
  wpm: 300,
  fontSize: 48,
  showProgress: true,
  maxChars: 12,
};

Deno.test("generateSelfContainedHtml: generates valid HTML", () => {
  const tokens = createTokens();
  const html = generateSelfContainedHtml(tokens, defaultConfig);

  assertStringIncludes(html, "<!DOCTYPE html>");
  assertStringIncludes(html, "<html>");
  assertStringIncludes(html, "</html>");
});

Deno.test("generateSelfContainedHtml: embeds tokens as JSON", () => {
  const tokens = createTokens();
  const html = generateSelfContainedHtml(tokens, defaultConfig);

  assertStringIncludes(html, '"Hello"');
  assertStringIncludes(html, '"world"');
  assertStringIncludes(html, '"programming"');
});

Deno.test("generateSelfContainedHtml: embeds config", () => {
  const tokens = createTokens();
  const html = generateSelfContainedHtml(tokens, defaultConfig);

  assertStringIncludes(html, '"wpm":300');
  assertStringIncludes(html, '"fontSize":48');
});

Deno.test("generateSelfContainedHtml: includes SpritzEngine class", () => {
  const tokens = createTokens();
  const html = generateSelfContainedHtml(tokens, defaultConfig);

  assertStringIncludes(html, "class SpritzEngine");
  assertStringIncludes(html, "getCurrentToken()");
  assertStringIncludes(html, "play()");
  assertStringIncludes(html, "pause()");
});

Deno.test("generateSelfContainedHtml: includes keyboard controls", () => {
  const tokens = createTokens();
  const html = generateSelfContainedHtml(tokens, defaultConfig);

  assertStringIncludes(html, "addEventListener('keydown'");
  assertStringIncludes(html, "case ' ':");
  assertStringIncludes(html, "case 'ArrowRight':");
});

Deno.test("generateSelfContainedHtml: includes ORP generation", () => {
  const tokens = createTokens();
  const html = generateSelfContainedHtml(tokens, defaultConfig);

  assertStringIncludes(html, "generateOrpHtml");
  assertStringIncludes(html, 'class="orp"');
});

Deno.test("generateSelfContainedHtml: includes styles", () => {
  const tokens = createTokens();
  const html = generateSelfContainedHtml(tokens, defaultConfig);

  assertStringIncludes(html, "--font-size: 48px");
  assertStringIncludes(html, "--orp-color: #FF0000");
});

Deno.test("generateSelfContainedHtml: handles Japanese text", () => {
  const tokens: TokenData[] = [
    { text: "こんにちは", orpIndex: 1 },
    { text: "世界", orpIndex: 0 },
  ];
  const html = generateSelfContainedHtml(tokens, defaultConfig);

  assertStringIncludes(html, "こんにちは");
  assertStringIncludes(html, "世界");
});

Deno.test("generateSelfContainedHtml: escapes script tags in text", () => {
  const tokens: TokenData[] = [
    { text: "</script>", orpIndex: 0 },
  ];
  const html = generateSelfContainedHtml(tokens, defaultConfig);

  // Should escape </script> to prevent breaking HTML
  assertEquals(html.includes("</script></script>"), false);
});

Deno.test("generateSelfContainedHtml: uses custom fontSize", () => {
  const tokens = createTokens();
  const config: SpritzHtmlConfig = {
    wpm: 500,
    fontSize: 64,
    showProgress: true,
    maxChars: 12,
  };
  const html = generateSelfContainedHtml(tokens, config);

  assertStringIncludes(html, "--font-size: 64px");
  assertStringIncludes(html, '"wpm":500');
});
