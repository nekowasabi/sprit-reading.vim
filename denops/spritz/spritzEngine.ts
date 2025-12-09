/**
 * SpritzEngine - State management and timer control for Spritz speed reading
 */
import type { Token } from "./tokenizer.ts";

const MIN_WPM = 100;
const MAX_WPM = 1000;
const DEFAULT_WPM = 300;

export class SpritzEngine {
  private tokens: Token[] = [];
  private currentIndex = 0;
  private wpm = DEFAULT_WPM;
  private playing = false;
  private timerId: number | null = null;
  private onTickCallback: ((index: number) => void) | null = null;

  /**
   * Load tokens to display
   */
  loadTokens(tokens: Token[]): void {
    this.tokens = tokens;
    this.currentIndex = 0;
    this.playing = false;
    this.stopTimer();
  }

  /**
   * Get all loaded tokens
   */
  getTokens(): Token[] {
    return this.tokens;
  }

  /**
   * Get total token count
   */
  getTotalCount(): number {
    return this.tokens.length;
  }

  /**
   * Get current token index
   */
  getCurrentIndex(): number {
    return this.currentIndex;
  }

  /**
   * Get current token
   */
  getCurrentToken(): Token | undefined {
    return this.tokens[this.currentIndex];
  }

  /**
   * Move to next token
   */
  next(): void {
    if (this.currentIndex < this.tokens.length - 1) {
      this.currentIndex++;
    }
  }

  /**
   * Move to previous token
   */
  previous(): void {
    if (this.currentIndex > 0) {
      this.currentIndex--;
    }
  }

  /**
   * Reset to beginning
   */
  reset(): void {
    this.currentIndex = 0;
    this.playing = false;
    this.stopTimer();
  }

  /**
   * Get current WPM setting
   */
  getWpm(): number {
    return this.wpm;
  }

  /**
   * Set WPM (clamped to valid range)
   */
  setWpm(wpm: number): void {
    this.wpm = Math.max(MIN_WPM, Math.min(MAX_WPM, wpm));
  }

  /**
   * Check if currently playing
   */
  isPlaying(): boolean {
    return this.playing;
  }

  /**
   * Start playback
   */
  play(): void {
    if (this.tokens.length === 0) return;
    this.playing = true;
    this.startTimer();
  }

  /**
   * Pause playback
   */
  pause(): void {
    this.playing = false;
    this.stopTimer();
  }

  /**
   * Toggle play/pause
   */
  toggle(): void {
    if (this.playing) {
      this.pause();
    } else {
      this.play();
    }
  }

  /**
   * Get progress percentage (0-100)
   */
  getProgress(): number {
    if (this.tokens.length === 0) return 0;
    return Math.floor((this.currentIndex / this.tokens.length) * 100);
  }

  /**
   * Calculate delay in milliseconds based on WPM
   */
  getDelayMs(): number {
    return Math.floor(60000 / this.wpm);
  }

  /**
   * Check if finished (at last token)
   */
  isFinished(): boolean {
    return this.currentIndex >= this.tokens.length - 1;
  }

  /**
   * Set callback for each tick
   */
  setOnTick(callback: (index: number) => void): void {
    this.onTickCallback = callback;
  }

  /**
   * Start the timer
   */
  private startTimer(): void {
    this.stopTimer();
    this.tick();
  }

  /**
   * Stop the timer
   */
  private stopTimer(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  /**
   * Timer tick - advance and schedule next
   */
  private tick(): void {
    if (!this.playing) return;

    // Call callback
    if (this.onTickCallback) {
      this.onTickCallback(this.currentIndex);
    }

    // Check if finished
    if (this.isFinished()) {
      this.pause();
      return;
    }

    // Schedule next tick
    this.timerId = setTimeout(() => {
      this.next();
      this.tick();
    }, this.getDelayMs());
  }

  /**
   * Clean up resources
   */
  destroy(): void {
    this.stopTimer();
    this.tokens = [];
    this.onTickCallback = null;
  }
}
