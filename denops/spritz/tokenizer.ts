/**
 * Tokenizer for Spritz Speed Reading
 * Splits text into tokens with ORP (Optimal Recognition Point) information
 */
import { calculateOrp } from "./orp.ts";

/**
 * Token represents a single word/segment with ORP information
 */
export interface Token {
  text: string;
  orpIndex: number;
  isJapanese: boolean;
}

/**
 * Check if text contains Japanese characters (hiragana, katakana, or kanji)
 */
export function isJapaneseText(text: string): boolean {
  // Hiragana: \u3040-\u309F
  // Katakana: \u30A0-\u30FF
  // Kanji: \u4E00-\u9FAF
  const japaneseRegex = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/;
  return japaneseRegex.test(text);
}

/**
 * Simple Japanese text segmenter using character-based rules
 * This is a fallback when TinySegmenter is not available
 */
function segmentJapanese(text: string): string[] {
  const segments: string[] = [];
  let current = "";

  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    current += char;

    // Simple segmentation rules:
    // - Break after particles (は、が、を、に、で、と、の、も、へ、や、か)
    // - Break after punctuation
    const particles = [
      "は",
      "が",
      "を",
      "に",
      "で",
      "と",
      "の",
      "も",
      "へ",
      "や",
      "か",
    ];
    const punctuation = ["。", "、", "！", "？", "　"];

    if (particles.includes(char) || punctuation.includes(char)) {
      if (current.length > 0) {
        segments.push(current);
        current = "";
      }
    }
  }

  // Add remaining text
  if (current.length > 0) {
    segments.push(current);
  }

  return segments.filter((s) => s.trim().length > 0);
}

/**
 * Tokenize English text by whitespace
 */
function tokenizeEnglish(text: string): Token[] {
  return text
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .map((word) => ({
      text: word,
      orpIndex: calculateOrp(word),
      isJapanese: false,
    }));
}

/**
 * Tokenize Japanese text using simple segmentation
 */
function tokenizeJapanese(text: string): Token[] {
  const segments = segmentJapanese(text);
  return segments.map((segment) => ({
    text: segment,
    orpIndex: calculateOrp(segment),
    isJapanese: true,
  }));
}

/**
 * Main tokenize function
 * Handles both English and Japanese text
 */
export function tokenize(text: string): Token[] {
  if (!text || text.trim().length === 0) {
    return [];
  }

  // Check if text contains Japanese
  if (isJapaneseText(text)) {
    // For mixed text, we need more sophisticated handling
    // For now, treat as Japanese if any Japanese characters are present
    return tokenizeJapanese(text);
  }

  return tokenizeEnglish(text);
}

/**
 * Split long words into smaller chunks
 */
export function splitLongWord(word: string, maxChars: number = 12): string[] {
  const chars = [...word];
  if (chars.length <= maxChars) {
    return [word];
  }

  const chunks: string[] = [];
  for (let i = 0; i < chars.length; i += maxChars) {
    chunks.push(chars.slice(i, i + maxChars).join(""));
  }
  return chunks;
}

/**
 * Preprocess tokens by splitting long words
 * @param tokens - Array of tokens to preprocess
 * @param maxChars - Maximum characters per token
 * @returns Array of tokens with long words split
 */
export function preprocessTokens(tokens: Token[], maxChars: number): Token[] {
  return tokens.flatMap((token) => {
    const chunks = splitLongWord(token.text, maxChars);
    return chunks.map((chunk) => ({
      text: chunk,
      orpIndex: calculateOrp(chunk),
      isJapanese: token.isJapanese,
    }));
  });
}
