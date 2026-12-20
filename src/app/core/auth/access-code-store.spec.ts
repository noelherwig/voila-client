import { TestBed } from '@angular/core/testing';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { FakeStorage } from '@testing/fake-storage';
import { ACCESS_CODE_STORAGE_KEY, AccessCodeStore } from './access-code-store';

describe('AccessCodeStore', () => {
  describe('Stored access code', () => {
    it('should have no access code when nothing is stored', () => {
      provideStorage(new FakeStorage());

      const accessCodeStore = TestBed.inject(AccessCodeStore);

      expect(accessCodeStore.hasAccessCode()).toBe(false);
    });

    it('should restore a stored access code', () => {
      provideStorage(new FakeStorage({ [ACCESS_CODE_STORAGE_KEY]: 'obvious-fake-access-code' }));

      const accessCodeStore = TestBed.inject(AccessCodeStore);

      expect(accessCodeStore.hasAccessCode()).toBe(true);
      expect(accessCodeStore.accessCode()).toBe('obvious-fake-access-code');
    });

    it('should ignore an empty stored access code', () => {
      provideStorage(new FakeStorage({ [ACCESS_CODE_STORAGE_KEY]: '' }));

      const accessCodeStore = TestBed.inject(AccessCodeStore);

      expect(accessCodeStore.hasAccessCode()).toBe(false);
    });
  });

  describe('Saved access code', () => {
    it('should keep and store the saved access code', () => {
      const fakeStorage = provideStorage(new FakeStorage());
      const accessCodeStore = TestBed.inject(AccessCodeStore);

      accessCodeStore.saveAccessCode('obvious-fake-access-code');

      expect(accessCodeStore.accessCode()).toBe('obvious-fake-access-code');
      expect(fakeStorage.getItem(ACCESS_CODE_STORAGE_KEY)).toBe('obvious-fake-access-code');
    });

    it('should replace the stored access code with a new one', () => {
      const fakeStorage = provideStorage(
        new FakeStorage({ [ACCESS_CODE_STORAGE_KEY]: 'obvious-fake-access-code' }),
      );
      const accessCodeStore = TestBed.inject(AccessCodeStore);

      accessCodeStore.saveAccessCode('nieuw');

      expect(fakeStorage.getItem(ACCESS_CODE_STORAGE_KEY)).toBe('nieuw');
    });
  });

  describe('Rejected access code', () => {
    it('should not reject the access code at the start', () => {
      provideStorage(new FakeStorage({ [ACCESS_CODE_STORAGE_KEY]: 'obvious-fake-access-code' }));

      const accessCodeStore = TestBed.inject(AccessCodeStore);

      expect(accessCodeStore.isAccessCodeRejected()).toBe(false);
    });

    it('should forget and remove the access code after a rejection', () => {
      const fakeStorage = provideStorage(
        new FakeStorage({ [ACCESS_CODE_STORAGE_KEY]: 'obvious-fake-access-code' }),
      );
      const accessCodeStore = TestBed.inject(AccessCodeStore);

      accessCodeStore.rejectAccessCode();

      expect(accessCodeStore.hasAccessCode()).toBe(false);
      expect(accessCodeStore.accessCode()).toBeNull();
      expect(accessCodeStore.isAccessCodeRejected()).toBe(true);
      expect(fakeStorage.getItem(ACCESS_CODE_STORAGE_KEY)).toBeNull();
    });

    it('should clear the rejection when the user saves a new access code', () => {
      provideStorage(new FakeStorage({ [ACCESS_CODE_STORAGE_KEY]: 'obvious-fake-access-code' }));
      const accessCodeStore = TestBed.inject(AccessCodeStore);
      accessCodeStore.rejectAccessCode();

      accessCodeStore.saveAccessCode('nieuw');

      expect(accessCodeStore.isAccessCodeRejected()).toBe(false);
      expect(accessCodeStore.accessCode()).toBe('nieuw');
    });
  });

  describe('Log out', () => {
    it('should forget and remove the access code when the user logs out', () => {
      const fakeStorage = provideStorage(
        new FakeStorage({ [ACCESS_CODE_STORAGE_KEY]: 'obvious-fake-access-code' }),
      );
      const accessCodeStore = TestBed.inject(AccessCodeStore);

      accessCodeStore.removeAccessCode();

      expect(accessCodeStore.hasAccessCode()).toBe(false);
      expect(fakeStorage.getItem(ACCESS_CODE_STORAGE_KEY)).toBeNull();
    });

    it('should not reject the access code when the user logs out', () => {
      provideStorage(new FakeStorage({ [ACCESS_CODE_STORAGE_KEY]: 'obvious-fake-access-code' }));
      const accessCodeStore = TestBed.inject(AccessCodeStore);

      accessCodeStore.removeAccessCode();

      expect(accessCodeStore.isAccessCodeRejected()).toBe(false);
    });

    it('should clear an earlier rejection when the user logs out', () => {
      provideStorage(new FakeStorage());
      const accessCodeStore = TestBed.inject(AccessCodeStore);
      accessCodeStore.rejectAccessCode();

      accessCodeStore.removeAccessCode();

      expect(accessCodeStore.isAccessCodeRejected()).toBe(false);
    });
  });

  describe('Unavailable storage', () => {
    it('should have no access code when the storage cannot be read', () => {
      provideStorage(new FakeStorage({}, true));

      const accessCodeStore = TestBed.inject(AccessCodeStore);

      expect(accessCodeStore.hasAccessCode()).toBe(false);
    });

    it('should keep the access code for this session when the storage cannot be written', () => {
      provideStorage(new FakeStorage({}, true));
      const accessCodeStore = TestBed.inject(AccessCodeStore);

      accessCodeStore.saveAccessCode('obvious-fake-access-code');

      expect(accessCodeStore.hasAccessCode()).toBe(true);
    });

    it('should forget the access code after a rejection when the storage cannot be written', () => {
      provideStorage(new FakeStorage({}, true));
      const accessCodeStore = TestBed.inject(AccessCodeStore);
      accessCodeStore.saveAccessCode('obvious-fake-access-code');

      accessCodeStore.rejectAccessCode();

      expect(accessCodeStore.hasAccessCode()).toBe(false);
      expect(accessCodeStore.isAccessCodeRejected()).toBe(true);
    });

    it('should forget the access code after a log out when the storage cannot be written', () => {
      provideStorage(new FakeStorage({}, true));
      const accessCodeStore = TestBed.inject(AccessCodeStore);
      accessCodeStore.saveAccessCode('obvious-fake-access-code');

      accessCodeStore.removeAccessCode();

      expect(accessCodeStore.hasAccessCode()).toBe(false);
    });
  });
});

function provideStorage(fakeStorage: FakeStorage): FakeStorage {
  TestBed.configureTestingModule({
    providers: [{ provide: LOCAL_STORAGE, useValue: fakeStorage }],
  });

  return fakeStorage;
}
