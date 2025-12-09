/**
 * Phase 4: HTML生成テスト
 * ORP表示用のHTMLを生成するテスト
 */
import { assertEquals, assertStringIncludes } from "@std/assert";
import { generateOrpHtml, generateProgressBar } from "../denops/spritz/html.ts";

Deno.test("generateOrpHtml: generates HTML with ORP span", () => {
  const html = generateOrpHtml("programming", 3);
  assertStringIncludes(html, '<span class="orp">g</span>');
});

Deno.test("generateOrpHtml: splits word correctly", () => {
  const html = generateOrpHtml("Hello", 1);
  assertStringIncludes(html, '<span class="before">H</span>');
  assertStringIncludes(html, '<span class="orp">e</span>');
  assertStringIncludes(html, '<span class="after">llo</span>');
});

Deno.test("generateOrpHtml: handles single character", () => {
  const html = generateOrpHtml("a", 0);
  assertStringIncludes(html, '<span class="orp">a</span>');
});

Deno.test("generateOrpHtml: handles Japanese characters", () => {
  const html = generateOrpHtml("こんにちは", 1);
  assertStringIncludes(html, '<span class="orp">ん</span>');
});

Deno.test("generateProgressBar: generates progress bar", () => {
  const bar = generateProgressBar(50, 100, 300);
  assertStringIncludes(bar, "50%");
  assertStringIncludes(bar, "300 WPM");
});

Deno.test("generateProgressBar: handles 0 progress", () => {
  const bar = generateProgressBar(0, 100, 300);
  assertStringIncludes(bar, "0%");
});

Deno.test("generateProgressBar: handles 100% progress", () => {
  const bar = generateProgressBar(100, 100, 300);
  assertStringIncludes(bar, "100%");
});
