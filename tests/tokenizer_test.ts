/**
 * Phase 2: Tokenizer テスト (TDD Red Phase)
 * テキストを単語に分割するテスト
 */
import { assertEquals } from "@std/assert";
import {
  isJapaneseText,
  tokenize,
  splitLongWord,
  preprocessTokens,
  type Token,
} from "../denops/spritz/tokenizer.ts";

// === 日本語判定テスト ===

Deno.test("isJapaneseText: detects hiragana", () => {
  assertEquals(isJapaneseText("こんにちは"), true);
});

Deno.test("isJapaneseText: detects katakana", () => {
  assertEquals(isJapaneseText("カタカナ"), true);
});

Deno.test("isJapaneseText: detects kanji", () => {
  assertEquals(isJapaneseText("漢字"), true);
});

Deno.test("isJapaneseText: returns false for English", () => {
  assertEquals(isJapaneseText("Hello"), false);
});

Deno.test("isJapaneseText: detects mixed text", () => {
  assertEquals(isJapaneseText("Hello世界"), true);
});

// === 英語トークナイズテスト ===

Deno.test("tokenize: splits English by whitespace", () => {
  const tokens = tokenize("Hello world");
  assertEquals(tokens.length, 2);
  assertEquals(tokens[0].text, "Hello");
  assertEquals(tokens[1].text, "world");
});

Deno.test("tokenize: handles punctuation", () => {
  const tokens = tokenize("Hello, world!");
  assertEquals(tokens.length, 2);
  assertEquals(tokens[0].text, "Hello,");
  assertEquals(tokens[1].text, "world!");
});

Deno.test("tokenize: handles multiple spaces", () => {
  const tokens = tokenize("Hello   world");
  assertEquals(tokens.length, 2);
});

Deno.test("tokenize: empty string returns empty array", () => {
  const tokens = tokenize("");
  assertEquals(tokens.length, 0);
});

Deno.test("tokenize: calculates ORP for each token", () => {
  const tokens = tokenize("Hello programming");
  assertEquals(tokens[0].orpIndex, 1); // "Hello" (5 chars) → 1
  assertEquals(tokens[1].orpIndex, 3); // "programming" (11 chars) → 3
});

// === 日本語トークナイズテスト（TinySegmenter） ===

Deno.test("tokenize: handles Japanese text", () => {
  const tokens = tokenize("私の名前は田中です");
  // TinySegmenter で分割されることを確認
  assertEquals(tokens.length > 1, true);
});

Deno.test("tokenize: Japanese tokens have ORP", () => {
  const tokens = tokenize("こんにちは");
  assertEquals(tokens.length >= 1, true);
  assertEquals(typeof tokens[0].orpIndex, "number");
});

// === 長い単語の分割テスト ===

Deno.test("splitLongWord: returns original word if shorter than maxChars", () => {
  const chunks = splitLongWord("Hello", 12);
  assertEquals(chunks, ["Hello"]);
});

Deno.test("splitLongWord: splits word at maxChars boundary", () => {
  const chunks = splitLongWord("programming", 5);
  assertEquals(chunks, ["progr", "ammin", "g"]);
});

Deno.test("splitLongWord: handles Japanese text correctly", () => {
  const chunks = splitLongWord("プログラミング", 3);
  assertEquals(chunks, ["プログ", "ラミン", "グ"]);
});

Deno.test("splitLongWord: returns word as-is if exactly maxChars", () => {
  const chunks = splitLongWord("Hello", 5);
  assertEquals(chunks, ["Hello"]);
});

// === preprocessTokens テスト ===

Deno.test("preprocessTokens: splits long tokens and recalculates ORP", () => {
  const tokens: Token[] = [
    { text: "supercalifragilistic", orpIndex: 5, isJapanese: false },
  ];
  const processed = preprocessTokens(tokens, 10);

  assertEquals(processed.length, 2);
  assertEquals(processed[0].text, "supercalif");
  assertEquals(processed[1].text, "ragilistic");
  // ORP should be recalculated for each chunk
  assertEquals(processed[0].orpIndex, 3); // 10 chars → ceil(9/4) = 3
  assertEquals(processed[1].orpIndex, 3); // 10 chars → ceil(9/4) = 3
});

Deno.test("preprocessTokens: preserves short tokens unchanged", () => {
  const tokens: Token[] = [
    { text: "Hello", orpIndex: 1, isJapanese: false },
    { text: "world", orpIndex: 1, isJapanese: false },
  ];
  const processed = preprocessTokens(tokens, 12);

  assertEquals(processed.length, 2);
  assertEquals(processed[0].text, "Hello");
  assertEquals(processed[1].text, "world");
});

Deno.test("preprocessTokens: preserves isJapanese flag", () => {
  const tokens: Token[] = [
    { text: "とても長い日本語のテキスト", orpIndex: 1, isJapanese: true },
  ];
  const processed = preprocessTokens(tokens, 5);

  assertEquals(processed.every(t => t.isJapanese), true);
});
