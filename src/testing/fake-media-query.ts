/**
 * Small MediaQueryList fake for unit tests. The jsdom environment has no matchMedia.
 * Call `change()` to simulate a color scheme change of the operating system.
 */
export class FakeMediaQuery {
  private readonly listeners = new Set<(event: MediaQueryListEvent) => void>();

  constructor(public matches = false) {}

  /**
   * Adds a listener for color scheme changes.
   *
   * @param _type The event type. Only "change" is supported.
   * @param listener The function to call on a change.
   */
  addEventListener(_type: 'change', listener: (event: MediaQueryListEvent) => void): void {
    this.listeners.add(listener);
  }

  /**
   * Removes a listener for color scheme changes.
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
   * Simulates a color scheme change of the operating system.
   *
   * @param isDarkPreferred True when the operating system now prefers a dark color scheme.
   */
  change(isDarkPreferred: boolean): void {
    this.matches = isDarkPreferred;
    this.listeners.forEach((listener) =>
      listener({ matches: isDarkPreferred } as MediaQueryListEvent),
    );
  }
}
