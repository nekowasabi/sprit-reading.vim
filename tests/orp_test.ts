/**
 * Phase 1: ORP計算テスト (TDD Red Phase)
 * ORP (Optimal Recognition Point) の計算をテスト
 * 計算式: 位置 = ⌈(単語長 - 1) / 4⌉
 */
import { assertEquals } from "@std/assert";
import { calculateOrp } from "../denops/spritz/orp.ts";

Deno.test("ORP calculation for single character", () => {
  assertEquals(calculateOrp("a"), 0); // 1文字 → ceil(0/4) = 0
});

Deno.test("ORP calculation for 2 characters", () => {
  assertEquals(calculateOrp("ab"), 1); // 2文字 → ceil(1/4) = 1
});

Deno.test("ORP calculation for 3 characters", () => {
  assertEquals(calculateOrp("abc"), 1); // 3文字 → ceil(2/4) = 1
});

Deno.test("ORP calculation for 5 characters (hello)", () => {
  assertEquals(calculateOrp("hello"), 1); // 5文字 → ceil(4/4) = 1
});

Deno.test("ORP calculation for 11 characters (programming)", () => {
  assertEquals(calculateOrp("programming"), 3); // 11文字 → ceil(10/4) = 3
});

Deno.test("ORP calculation for Japanese characters", () => {
  assertEquals(calculateOrp("こんにちは"), 1); // 5文字 → ceil(4/4) = 1
  assertEquals(calculateOrp("あ"), 0);       // 1文字 → 0
});

Deno.test("ORP calculation for mixed text", () => {
  assertEquals(calculateOrp("Hello世界"), 2); // 7文字 → ceil(6/4) = 2
});
