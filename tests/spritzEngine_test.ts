/**
 * SpritzEngine Tests (TDD - Red Phase)
 */
import { assertEquals } from "@std/assert";
import { SpritzEngine } from "../denops/spritz/spritzEngine.ts";
import type { Token } from "../denops/spritz/tokenizer.ts";

const createTokens = (words: string[]): Token[] =>
  words.map((text) => ({
    text,
    orpIndex: Math.ceil((text.length - 1) / 4),
    isJapanese: false,
  }));

Deno.test("SpritzEngine - initialization with default values", () => {
  const engine = new SpritzEngine();
  assertEquals(engine.getCurrentIndex(), 0);
  assertEquals(engine.getWpm(), 300);
  assertEquals(engine.isPlaying(), false);
  assertEquals(engine.getTokens().length, 0);
});

Deno.test("SpritzEngine - load tokens", () => {
  const engine = new SpritzEngine();
  const tokens = createTokens(["Hello", "world"]);
  engine.loadTokens(tokens);
  assertEquals(engine.getTokens().length, 2);
  assertEquals(engine.getTotalCount(), 2);
});

Deno.test("SpritzEngine - getCurrentToken returns current word", () => {
  const engine = new SpritzEngine();
  const tokens = createTokens(["Hello", "world"]);
  engine.loadTokens(tokens);
  assertEquals(engine.getCurrentToken()?.text, "Hello");
});

Deno.test("SpritzEngine - next moves to next word", () => {
  const engine = new SpritzEngine();
  const tokens = createTokens(["Hello", "world", "test"]);
  engine.loadTokens(tokens);

  engine.next();
  assertEquals(engine.getCurrentIndex(), 1);
  assertEquals(engine.getCurrentToken()?.text, "world");
});

Deno.test("SpritzEngine - previous moves to previous word", () => {
  const engine = new SpritzEngine();
  const tokens = createTokens(["Hello", "world", "test"]);
  engine.loadTokens(tokens);

  engine.next();
  engine.next();
  engine.previous();
  assertEquals(engine.getCurrentIndex(), 1);
  assertEquals(engine.getCurrentToken()?.text, "world");
});

Deno.test("SpritzEngine - previous does not go below 0", () => {
  const engine = new SpritzEngine();
  const tokens = createTokens(["Hello", "world"]);
  engine.loadTokens(tokens);

  engine.previous();
  assertEquals(engine.getCurrentIndex(), 0);
});

Deno.test("SpritzEngine - next does not exceed token count", () => {
  const engine = new SpritzEngine();
  const tokens = createTokens(["Hello", "world"]);
  engine.loadTokens(tokens);

  engine.next();
  engine.next();
  engine.next(); // Should not exceed
  assertEquals(engine.getCurrentIndex(), 1);
});

Deno.test("SpritzEngine - reset returns to beginning", () => {
  const engine = new SpritzEngine();
  const tokens = createTokens(["Hello", "world", "test"]);
  engine.loadTokens(tokens);

  engine.next();
  engine.next();
  engine.reset();
  assertEquals(engine.getCurrentIndex(), 0);
});

Deno.test("SpritzEngine - setWpm changes speed", () => {
  const engine = new SpritzEngine();
  engine.setWpm(500);
  assertEquals(engine.getWpm(), 500);
});

Deno.test("SpritzEngine - setWpm clamps to valid range", () => {
  const engine = new SpritzEngine();

  engine.setWpm(50); // Below minimum
  assertEquals(engine.getWpm(), 100);

  engine.setWpm(1500); // Above maximum
  assertEquals(engine.getWpm(), 1000);
});

Deno.test("SpritzEngine - play and pause toggle", () => {
  const engine = new SpritzEngine();
  const tokens = createTokens(["Hello", "world"]);
  engine.loadTokens(tokens);

  assertEquals(engine.isPlaying(), false);
  engine.play();
  assertEquals(engine.isPlaying(), true);
  engine.pause();
  assertEquals(engine.isPlaying(), false);
});

Deno.test("SpritzEngine - toggle switches play state", () => {
  const engine = new SpritzEngine();
  const tokens = createTokens(["Hello", "world"]);
  engine.loadTokens(tokens);

  assertEquals(engine.isPlaying(), false);
  engine.toggle();
  assertEquals(engine.isPlaying(), true);
  engine.toggle();
  assertEquals(engine.isPlaying(), false);
});

Deno.test("SpritzEngine - getProgress returns correct percentage", () => {
  const engine = new SpritzEngine();
  const tokens = createTokens(["a", "b", "c", "d", "e"]);
  engine.loadTokens(tokens);

  assertEquals(engine.getProgress(), 0);
  engine.next();
  engine.next();
  assertEquals(engine.getProgress(), 40); // 2/5 = 40%
});

Deno.test("SpritzEngine - getDelayMs calculates correct interval", () => {
  const engine = new SpritzEngine();

  engine.setWpm(300);
  assertEquals(engine.getDelayMs(), 200); // 60000 / 300 = 200ms

  engine.setWpm(600);
  assertEquals(engine.getDelayMs(), 100); // 60000 / 600 = 100ms
});

Deno.test("SpritzEngine - isFinished returns true at end", () => {
  const engine = new SpritzEngine();
  const tokens = createTokens(["Hello", "world"]);
  engine.loadTokens(tokens);

  assertEquals(engine.isFinished(), false);
  engine.next();
  assertEquals(engine.isFinished(), true);
});

Deno.test("SpritzEngine - callback is called on tick", async () => {
  const engine = new SpritzEngine();
  const tokens = createTokens(["Hello", "world", "test"]);
  engine.loadTokens(tokens);

  const calledWith: number[] = [];
  engine.setOnTick((index) => calledWith.push(index));

  engine.setWpm(1000); // Fast for testing
  engine.play();

  // Wait for a few ticks
  await new Promise((resolve) => setTimeout(resolve, 200));
  engine.pause();

  assertEquals(calledWith.length > 0, true);
});
