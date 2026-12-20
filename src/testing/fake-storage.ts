/**
 * Storage fake for unit tests. It keeps the items in memory. A blocked fake throws on each call,
 * like the storage of a browser that blocks cookies.
 */
export class FakeStorage implements Storage {
  private readonly storedEntries: Map<string, string>;

  /**
   * Makes the fake.
   *
   * @param storedItems The items that the storage contains at the start.
   * @param isBlocked True when each call must throw an error.
   */
  constructor(
    storedItems: Record<string, string> = {},
    private readonly isBlocked = false,
  ) {
    this.storedEntries = new Map(Object.entries(storedItems));
  }

  /**
   * Gives the number of items.
   *
   * @returns The number of stored items.
   */
  get length(): number {
    this.throwWhenBlocked();
    return this.storedEntries.size;
  }

  /** Removes all items. */
  clear(): void {
    this.throwWhenBlocked();
    this.storedEntries.clear();
  }

  /**
   * Gives the value of an item.
   *
   * @param key The key of the item.
   * @returns The value, or null when no item has the key.
   */
  getItem(key: string): string | null {
    this.throwWhenBlocked();
    return this.storedEntries.get(key) ?? null;
  }

  /**
   * Gives the key at a position.
   *
   * @param index The position of the key.
   * @returns The key, or null when no item has the position.
   */
  key(index: number): string | null {
    this.throwWhenBlocked();
    return [...this.storedEntries.keys()][index] ?? null;
  }

  /**
   * Removes an item.
   *
   * @param key The key of the item.
   */
  removeItem(key: string): void {
    this.throwWhenBlocked();
    this.storedEntries.delete(key);
  }

  /**
   * Stores an item.
   *
   * @param key The key of the item.
   * @param storedValue The value of the item.
   */
  setItem(key: string, storedValue: string): void {
    this.throwWhenBlocked();
    this.storedEntries.set(key, storedValue);
  }

  private throwWhenBlocked(): void {
    if (this.isBlocked) {
      throw new Error('The storage is blocked.');
    }
  }
}
