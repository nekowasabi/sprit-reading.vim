/**
 * ORP (Optimal Recognition Point) Calculator
 * Spritz speed reading uses ORP to highlight the optimal focus point in each word.
 *
 * Formula: position = ⌈(word_length - 1) / 4⌉
 *
 * Examples:
 * - "a" (1 char) → 0
 * - "ab" (2 chars) → 0
 * - "abc" (3 chars) → 1
 * - "hello" (5 chars) → 1
 * - "programming" (11 chars) → 3
 */

/**
 * Calculate the ORP (Optimal Recognition Point) index for a given word.
 * @param word - The word to calculate ORP for
 * @returns The 0-indexed position of the ORP character
 */
export function calculateOrp(word: string): number {
  // Use spread operator to correctly count Unicode characters (including Japanese)
  const length = [...word].length;
  if (length === 0) return 0;
  return Math.ceil((length - 1) / 4);
}

/**
 * Split a word into three parts: before ORP, ORP character, after ORP
 * @param word - The word to split
 * @returns Object containing before, orp, and after parts
 */
export function splitByOrp(word: string): {
  before: string;
  orp: string;
  after: string;
} {
  const chars = [...word];
  const orpIndex = calculateOrp(word);

  return {
    before: chars.slice(0, orpIndex).join(""),
    orp: chars[orpIndex] || "",
    after: chars.slice(orpIndex + 1).join(""),
  };
}
