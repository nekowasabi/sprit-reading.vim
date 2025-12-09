/**
 * HTML Generator for Spritz Speed Reading
 * Generates HTML for ORP-highlighted word display
 */

/**
 * Generate HTML for a word with ORP (Optimal Recognition Point) highlighted
 * @param word - The word to display
 * @param orpIndex - The index of the ORP character (0-based)
 * @returns HTML string with ORP highlighted
 */
export function generateOrpHtml(word: string, orpIndex: number): string {
  const chars = [...word];

  if (chars.length === 0) {
    return "";
  }

  const before = chars.slice(0, orpIndex).join("");
  const orp = chars[orpIndex] || "";
  const after = chars.slice(orpIndex + 1).join("");

  const parts: string[] = [];

  if (before) {
    parts.push(`<span class="before">${escapeHtml(before)}</span>`);
  }

  parts.push(`<span class="orp">${escapeHtml(orp)}</span>`);

  if (after) {
    parts.push(`<span class="after">${escapeHtml(after)}</span>`);
  }

  return parts.join("");
}

/**
 * Generate progress bar HTML
 * @param current - Current word index
 * @param total - Total number of words
 * @param wpm - Current words per minute
 * @returns HTML string for progress bar
 */
export function generateProgressBar(
  current: number,
  total: number,
  wpm: number,
): string {
  const percent = total > 0 ? Math.floor((current / total) * 100) : 0;
  const filledWidth = Math.floor(percent / 10);
  const emptyWidth = 10 - filledWidth;

  const filled = "=".repeat(filledWidth);
  const empty = " ".repeat(emptyWidth);

  return `[${filled}${empty}] ${percent}% ${wpm} WPM`;
}

/**
 * Escape HTML special characters
 */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Generate complete HTML page for Spritz display
 */
export function generateSpritzPage(options: {
  fontSize?: number;
  backgroundColor?: string;
  textColor?: string;
  orpColor?: string;
}): string {
  const {
    fontSize = 48,
    backgroundColor = "#1a1a1a",
    textColor = "#888888",
    orpColor = "#FF0000",
  } = options;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Spritz Reader</title>
  <style>
    :root {
      --font-size: ${fontSize}px;
      --bg-color: ${backgroundColor};
      --text-color: ${textColor};
      --orp-color: ${orpColor};
    }

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      background-color: var(--bg-color);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      height: 100vh;
      font-family: 'Courier New', monospace;
      color: var(--text-color);
    }

    .pivot {
      font-size: 14px;
      color: #666;
      user-select: none;
    }

    .word-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(var(--font-size) * 1.5);
      padding: 20px;
    }

    .word {
      font-size: var(--font-size);
      white-space: nowrap;
    }

    .word .before,
    .word .after {
      color: var(--text-color);
    }

    .word .orp {
      color: var(--orp-color);
      font-weight: bold;
    }

    .progress-container {
      margin-top: 30px;
      font-size: 14px;
      color: #666;
    }

    .controls {
      margin-top: 20px;
      font-size: 12px;
      color: #444;
    }
  </style>
</head>
<body>
  <div class="pivot">|</div>
  <div class="word-container">
    <div class="word" id="word"></div>
  </div>
  <div class="pivot">|</div>
  <div class="progress-container" id="progress"></div>
  <div class="controls">
    Space: Play/Pause | ←→: Speed | +/-: Font Size | Esc: Close
  </div>
  <script>
    // Will be populated by Deno
  </script>
</body>
</html>`;
}

/**
 * Token interface for self-contained HTML
 */
export interface TokenData {
  text: string;
  orpIndex: number;
}

/**
 * Config interface for self-contained HTML
 */
export interface SpritzHtmlConfig {
  wpm: number;
  fontSize: number;
  showProgress: boolean;
  maxChars: number;
}

/**
 * Generate self-contained HTML for external browser
 * All logic is embedded in the HTML - no communication with Deno needed
 */
export function generateSelfContainedHtml(
  tokens: TokenData[],
  config: SpritzHtmlConfig,
): string {
  // Escape tokens for JSON embedding (handle </script> in text)
  const tokensJson = JSON.stringify(tokens).replace(/<\/script>/gi, "<\\/script>");
  const configJson = JSON.stringify(config);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Spritz Reader</title>
  <style>
    :root {
      --font-size: ${config.fontSize}px;
      --bg-color: #1a1a1a;
      --text-color: #888888;
      --orp-color: #FF0000;
    }

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      background-color: var(--bg-color);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      height: 100vh;
      font-family: 'Courier New', 'Hiragino Kaku Gothic ProN', monospace;
      color: var(--text-color);
      user-select: none;
    }

    .pivot {
      font-size: 14px;
      color: #666;
    }

    .word-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(var(--font-size) * 1.5);
      padding: 20px;
    }

    .word {
      font-size: var(--font-size);
      white-space: nowrap;
    }

    .word .before,
    .word .after {
      color: var(--text-color);
    }

    .word .orp {
      color: var(--orp-color);
      font-weight: bold;
    }

    .progress-container {
      margin-top: 20px;
      font-size: 14px;
      color: #666;
      font-family: monospace;
    }

    .controls {
      margin-top: 15px;
      font-size: 11px;
      color: #444;
    }

    .status {
      margin-top: 5px;
      font-size: 12px;
      color: #555;
    }
  </style>
</head>
<body>
  <div class="pivot">|</div>
  <div class="word-container">
    <div class="word" id="word"></div>
  </div>
  <div class="pivot">|</div>
  <div class="progress-container" id="progress"></div>
  <div class="status" id="status">PAUSED</div>
  <div class="controls">
    Space: Play/Pause | ←→: Speed | +/-: Font | []: Chars | n/p: Next/Prev | r: Restart
  </div>

  <script>
    // =========================================
    // Embedded Data (injected by Deno)
    // =========================================
    const RAW_TOKENS = ${tokensJson};
    const CONFIG = ${configJson};
    let maxChars = CONFIG.maxChars || 12;
    const MIN_MAX_CHARS = 4;
    const MAX_MAX_CHARS = 30;

    // =========================================
    // Token Processing Functions
    // =========================================
    function calculateOrp(word) {
      const length = [...word].length;
      if (length === 0) return 0;
      return Math.ceil((length - 1) / 4);
    }

    function splitLongWord(word, maxLen) {
      const chars = [...word];
      if (chars.length <= maxLen) return [word];
      const chunks = [];
      for (let i = 0; i < chars.length; i += maxLen) {
        chunks.push(chars.slice(i, i + maxLen).join(''));
      }
      return chunks;
    }

    function preprocessTokens(tokens, maxLen) {
      return tokens.flatMap(token => {
        const chunks = splitLongWord(token.text, maxLen);
        return chunks.map(chunk => ({
          text: chunk,
          orpIndex: calculateOrp(chunk)
        }));
      });
    }

    let processedTokens = preprocessTokens(RAW_TOKENS, maxChars);

    // =========================================
    // SpritzEngine (JavaScript version)
    // =========================================
    class SpritzEngine {
      constructor(tokens, wpm) {
        this.tokens = tokens;
        this.currentIndex = 0;
        this.wpm = wpm;
        this.playing = false;
        this.timerId = null;
      }

      setTokens(tokens) {
        this.tokens = tokens;
        this.currentIndex = Math.min(this.currentIndex, tokens.length - 1);
      }

      getCurrentToken() { return this.tokens[this.currentIndex]; }
      getCurrentIndex() { return this.currentIndex; }
      getTotalCount() { return this.tokens.length; }
      getWpm() { return this.wpm; }
      isPlaying() { return this.playing; }
      isFinished() { return this.currentIndex >= this.tokens.length - 1; }
      getDelayMs() { return Math.floor(60000 / this.wpm); }

      setWpm(wpm) {
        this.wpm = Math.max(100, Math.min(1000, wpm));
      }

      next() {
        if (this.currentIndex < this.tokens.length - 1) {
          this.currentIndex++;
        }
      }

      previous() {
        if (this.currentIndex > 0) {
          this.currentIndex--;
        }
      }

      reset() {
        this.currentIndex = 0;
        this.pause();
      }

      toggle() {
        if (this.playing) {
          this.pause();
        } else {
          this.play();
        }
      }

      play() {
        if (this.tokens.length === 0) return;
        this.playing = true;
        this.startPlayback();
      }

      pause() {
        this.playing = false;
        if (this.timerId) {
          clearTimeout(this.timerId);
          this.timerId = null;
        }
      }

      startPlayback() {
        const tick = () => {
          if (!this.playing) return;
          updateDisplay();

          if (this.isFinished()) {
            this.pause();
            updateStatus();
            return;
          }

          this.timerId = setTimeout(() => {
            this.next();
            tick();
          }, this.getDelayMs());
        };
        tick();
      }
    }

    // =========================================
    // ORP HTML Generation (JavaScript version)
    // =========================================
    function generateOrpHtml(text, orpIndex) {
      const chars = [...text];
      // Guard: ensure orpIndex is valid
      const safeOrpIndex = Math.max(0, Math.min(orpIndex || 0, chars.length - 1));
      const before = chars.slice(0, safeOrpIndex).join('');
      const orp = chars[safeOrpIndex] || '';
      const after = chars.slice(safeOrpIndex + 1).join('');

      return '<span class="before">' + escapeHtml(before) + '</span>' +
             '<span class="orp">' + escapeHtml(orp) + '</span>' +
             '<span class="after">' + escapeHtml(after) + '</span>';
    }

    function escapeHtml(text) {
      return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    function generateProgressBar(current, total, wpm, chars) {
      const percent = total > 0 ? Math.floor((current / total) * 100) : 0;
      const filledWidth = Math.floor(percent / 10);
      const filled = '='.repeat(filledWidth);
      const empty = ' '.repeat(10 - filledWidth);
      return '[' + filled + empty + '] ' + percent + '% ' + wpm + ' WPM | ' + chars + ' chars';
    }

    // =========================================
    // UI Update Functions
    // =========================================
    let fontSize = CONFIG.fontSize;
    const engine = new SpritzEngine(processedTokens, CONFIG.wpm);

    function setMaxChars(newMaxChars) {
      maxChars = Math.max(MIN_MAX_CHARS, Math.min(MAX_MAX_CHARS, newMaxChars));
      processedTokens = preprocessTokens(RAW_TOKENS, maxChars);
      engine.setTokens(processedTokens);
    }

    function updateDisplay() {
      const token = engine.getCurrentToken();
      if (token) {
        document.getElementById('word').innerHTML =
          generateOrpHtml(token.text, token.orpIndex);
      }
      document.getElementById('progress').textContent =
        generateProgressBar(
          engine.getCurrentIndex(),
          engine.getTotalCount(),
          engine.getWpm(),
          maxChars
        );
    }

    function updateStatus() {
      document.getElementById('status').textContent =
        engine.isPlaying() ? 'PLAYING' : 'PAUSED';
    }

    function setFontSize(size) {
      fontSize = size;
      document.documentElement.style.setProperty('--font-size', size + 'px');
    }

    // =========================================
    // Keyboard Controls
    // =========================================
    document.addEventListener('keydown', (e) => {
      switch(e.key) {
        case ' ':
          e.preventDefault();
          engine.toggle();
          updateStatus();
          break;
        case 'ArrowRight':
        case 'l':
          engine.setWpm(engine.getWpm() + 50);
          updateDisplay();
          break;
        case 'ArrowLeft':
        case 'h':
          engine.setWpm(engine.getWpm() - 50);
          updateDisplay();
          break;
        case '+':
        case '=':
          fontSize = Math.min(96, fontSize + 4);
          setFontSize(fontSize);
          break;
        case '-':
          fontSize = Math.max(16, fontSize - 4);
          setFontSize(fontSize);
          break;
        case 'n':
          engine.pause();
          engine.next();
          updateDisplay();
          updateStatus();
          break;
        case 'p':
          engine.pause();
          engine.previous();
          updateDisplay();
          updateStatus();
          break;
        case 'r':
          engine.reset();
          updateDisplay();
          updateStatus();
          break;
        case '[':
          setMaxChars(maxChars - 1);
          updateDisplay();
          break;
        case ']':
          setMaxChars(maxChars + 1);
          updateDisplay();
          break;
      }
    });

    // Initial display
    updateDisplay();
    updateStatus();
  </script>
</body>
</html>`;
}
