import { computed, inject, Service, signal } from '@angular/core';
import { LOCAL_STORAGE } from '@shared/browser-tokens';

/** Storage key of the access code. */
export const ACCESS_CODE_STORAGE_KEY = 'access-code';

/**
 * Keeps the access code that the server needs for each question. The service stores the code in
 * the local storage of the browser, so the code stays after a reload.
 */
@Service()
export class AccessCodeStore {
  private readonly storage = inject(LOCAL_STORAGE);

  private readonly accessCode = signal(this.readStoredAccessCode());

  readonly hasAccessCode = computed(() => this.accessCode() !== null);

  /**
   * Saves the access code. A new code replaces the earlier code.
   *
   * @param accessCode The access code that the user enters.
   */
  saveAccessCode(accessCode: string): void {
    this.accessCode.set(accessCode);
    try {
      this.storage.setItem(ACCESS_CODE_STORAGE_KEY, accessCode);
    } catch {
      // The storage can be unavailable. Then the code stays only for this session.
    }
  }

  private readStoredAccessCode(): string | null {
    try {
      const storedAccessCode = this.storage.getItem(ACCESS_CODE_STORAGE_KEY);
      return storedAccessCode === '' ? null : storedAccessCode;
    } catch {
      // The storage can be unavailable, for example with blocked cookies. Then ask for the code.
      return null;
    }
  }
}
