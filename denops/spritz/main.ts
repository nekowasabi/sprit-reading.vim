/**
 * Spritz Speed Reading Plugin for Vim/Neovim
 * denops entry point
 */
import type { Denops } from "https://deno.land/x/denops_std@v6.5.1/mod.ts";
import * as fn from "https://deno.land/x/denops_std@v6.5.1/function/mod.ts";
import * as v from "https://deno.land/x/denops_std@v6.5.1/variable/mod.ts";
import { tokenize, preprocessTokens } from "./tokenizer.ts";
import { startSpritzInBrowser, type SpritzConfig } from "./browser.ts";

/**
 * Main entry point for denops plugin
 */
export async function main(denops: Denops): Promise<void> {
  /**
   * Get configuration from Vim global variables
   */
  async function getConfig(): Promise<Partial<SpritzConfig>> {
    const wpm = await v.g.get(denops, "spritz_wpm", 300) as number;
    const fontSize = await v.g.get(denops, "spritz_font_size", 48) as number;
    const windowWidth = await v.g.get(denops, "spritz_window_width", 600) as number;
    const windowHeight = await v.g.get(denops, "spritz_window_height", 200) as number;
    const alwaysOnTop = await v.g.get(denops, "spritz_always_on_top", true) as boolean;
    const showProgress = await v.g.get(denops, "spritz_show_progress", true) as boolean;
    const maxChars = await v.g.get(denops, "spritz_max_chars", 12) as number;

    return {
      wpm,
      fontSize,
      windowWidth,
      windowHeight,
      alwaysOnTop,
      showProgress,
      maxChars,
    };
  }

  /**
   * Get text from current buffer
   */
  async function getBufferText(): Promise<string> {
    const lines = await fn.getline(denops, 1, "$") as string[];
    return lines.join("\n");
  }

  /**
   * Get text from visual selection
   */
  async function getVisualText(line1: number, line2: number): Promise<string> {
    const lines = await fn.getline(denops, line1, line2) as string[];
    return lines.join("\n");
  }

  // Register commands
  denops.dispatcher = {
    /**
     * Start Spritz reader with buffer content or visual selection
     */
    async start(line1?: unknown, line2?: unknown): Promise<void> {
      const config = await getConfig();

      let text: string;
      if (typeof line1 === "number" && typeof line2 === "number") {
        text = await getVisualText(line1, line2);
      } else {
        text = await getBufferText();
      }

      if (!text.trim()) {
        await denops.cmd('echo "Spritz: No text to read"');
        return;
      }

      const rawTokens = tokenize(text);
      if (rawTokens.length === 0) {
        await denops.cmd('echo "Spritz: No tokens to display"');
        return;
      }

      // Preprocess tokens: split long words
      const maxChars = config.maxChars ?? 12;
      const tokens = preprocessTokens(rawTokens, maxChars);

      // Start browser
      try {
        await startSpritzInBrowser(tokens, config);
        await denops.cmd('echo "Spritz: Opened in browser"');
      } catch (e) {
        console.error("Spritz error:", e);
        await denops.cmd(`echo "Spritz: Error - ${e}"`);
      }
    },

    /**
     * Set WPM
     */
    async setWpm(wpm: unknown): Promise<void> {
      if (typeof wpm !== "number") {
        await denops.cmd('echo "Spritz: Invalid WPM value"');
        return;
      }
      await v.g.set(denops, "spritz_wpm", wpm);
      await denops.cmd(`echo "Spritz: WPM set to ${wpm}"`);
    },

    /**
     * Set font size
     */
    async setFontSize(size: unknown): Promise<void> {
      if (typeof size !== "number") {
        await denops.cmd('echo "Spritz: Invalid font size"');
        return;
      }
      await v.g.set(denops, "spritz_font_size", size);
      await denops.cmd(`echo "Spritz: Font size set to ${size}px"`);
    },
  };

  // Register Vim commands
  await denops.cmd(
    `command! -range SpritzStart call denops#notify("${denops.name}", "start", [<line1>, <line2>])`,
  );

  await denops.cmd(
    `command! -nargs=1 SpritzSetWpm call denops#notify("${denops.name}", "setWpm", [str2nr(<f-args>)])`,
  );

  await denops.cmd(
    `command! -nargs=1 SpritzSetFontSize call denops#notify("${denops.name}", "setFontSize", [str2nr(<f-args>)])`,
  );

  console.log("Spritz plugin loaded");
}
