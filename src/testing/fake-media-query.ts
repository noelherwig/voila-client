/**
 * Small MediaQueryList fake for unit tests. The jsdom environment has no matchMedia.
 * Call `change()` to simulate a change of the media query, for example of the color scheme.
 */
export class FakeMediaQuery {
  private readonly listeners = new Set<(event: MediaQueryListEvent) => void>();

  constructor(public matches = false) {}

  /**
   * Adds a listener for changes of the media query.
   *
   * @param _type The event type. Only "change" is supported.
   * @param listener The function to call on a change.
   */
  addEventListener(_type: 'change', listener: (event: MediaQueryListEvent) => void): void {
    this.listeners.add(listener);
  }

  /**
   * Removes a listener for changes of the media query.
   *
   * @param _type The event type. Only "change" is supported.
   * @param listener The function to remove.
   */
  removeEventListener(_type: 'change', listener: (event: MediaQueryListEvent) => void): void {
    this.listeners.delete(listener);
  }

  /**
   * Gives the number of listeners.
   *
   * @returns The number of listeners that are added now.
   */
  get listenerCount(): number {
    return this.listeners.size;
  }

  /**
   * Simulates a change of the media query.
   *
   * @param isMatching True when the media query now matches, for example a dark color scheme.
   */
  change(isMatching: boolean): void {
    this.matches = isMatching;
    this.listeners.forEach((listener) => listener({ matches: isMatching } as MediaQueryListEvent));
  }
}
