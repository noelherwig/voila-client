import { computed, inject, Service, signal } from '@angular/core';
import { LOCAL_STORAGE } from '@shared/browser-tokens';

/** Storage key of the access code. */
export const ACCESS_CODE_STORAGE_KEY = 'access-code';

/** State of the access code: no code, a saved code or a code that the server rejected. */
type AccessCodeState =
  { status: 'missing' } | { status: 'saved'; accessCode: string } | { status: 'rejected' };

/**
 * Keeps the access code that the server needs for each question. The service stores the code in
 * the local storage of the browser, so the code stays after a reload.
 */
@Service()
export class AccessCodeStore {
  private readonly storage = inject(LOCAL_STORAGE);

  private readonly accessCodeState = signal<AccessCodeState>(this.readStoredAccessCode());

  readonly accessCode = computed(() => {
    const accessCodeState = this.accessCodeState();
    return accessCodeState.status === 'saved' ? accessCodeState.accessCode : null;
  });

  readonly hasAccessCode = computed(() => this.accessCode() !== null);
  readonly isAccessCodeRejected = computed(() => this.accessCodeState().status === 'rejected');

  /**
   * Saves the access code. A new code replaces the earlier code.
   *
   * @param accessCode The access code that the user enters.
   */
  saveAccessCode(accessCode: string): void {
    this.accessCodeState.set({ status: 'saved', accessCode });
    try {
      this.storage.setItem(ACCESS_CODE_STORAGE_KEY, accessCode);
    } catch {
      // The storage can be unavailable. Then the code stays only for this session.
    }
  }

  /** Forgets the access code after the server rejected it. The app then asks for a new code. */
  rejectAccessCode(): void {
    this.forgetAccessCode({ status: 'rejected' });
  }

  /** Forgets the access code when the user logs out. */
  removeAccessCode(): void {
    this.forgetAccessCode({ status: 'missing' });
  }

  private forgetAccessCode(accessCodeState: AccessCodeState): void {
    this.accessCodeState.set(accessCodeState);
    try {
      this.storage.removeItem(ACCESS_CODE_STORAGE_KEY);
    } catch {
      // The storage can be unavailable. Then it also contains no code.
    }
  }

  private readStoredAccessCode(): AccessCodeState {
    try {
      const storedAccessCode = this.storage.getItem(ACCESS_CODE_STORAGE_KEY);
      return storedAccessCode
        ? { status: 'saved', accessCode: storedAccessCode }
        : { status: 'missing' };
    } catch {
      // The storage can be unavailable, for example with blocked cookies. Then ask for the code.
      return { status: 'missing' };
    }
  }
}
