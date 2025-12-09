/**
 * Browser Launcher for Spritz Speed Reading
 * Generates HTML file and opens in default browser
 */
import type { Token } from "./tokenizer.ts";
import { generateSelfContainedHtml, type TokenData, type SpritzHtmlConfig } from "./html.ts";

export interface SpritzConfig {
  wpm: number;
  fontSize: number;
  windowWidth: number;
  windowHeight: number;
  alwaysOnTop: boolean;
  showProgress: boolean;
  maxChars: number;
}

const DEFAULT_CONFIG: SpritzConfig = {
  wpm: 300,
  fontSize: 48,
  windowWidth: 600,
  windowHeight: 200,
  alwaysOnTop: true,
  showProgress: true,
  maxChars: 12,
};

/**
 * Start Spritz reader in external browser
 * @param tokens - Array of tokens to display
 * @param config - Configuration options
 */
export async function startSpritzInBrowser(
  tokens: Token[],
  config: Partial<SpritzConfig> = {},
): Promise<void> {
  const mergedConfig = { ...DEFAULT_CONFIG, ...config };

  // Convert tokens to TokenData format
  const tokenData: TokenData[] = tokens.map((t) => ({
    text: t.text,
    orpIndex: t.orpIndex,
  }));

  // Generate HTML config
  const htmlConfig: SpritzHtmlConfig = {
    wpm: mergedConfig.wpm,
    fontSize: mergedConfig.fontSize,
    showProgress: mergedConfig.showProgress,
    maxChars: mergedConfig.maxChars,
  };

  // Generate self-contained HTML
  const html = generateSelfContainedHtml(tokenData, htmlConfig);

  // Write to temporary file
  const htmlPath = "/tmp/spritz-reader.html";
  await Deno.writeTextFile(htmlPath, html);

  // Open in default browser (macOS)
  const command = new Deno.Command("open", {
    args: [htmlPath],
  });
  await command.output();
}
