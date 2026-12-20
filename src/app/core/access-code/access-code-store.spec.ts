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

      expect(accessCodeStore.hasAccessCode()).toBe(true);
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
  });
});

function provideStorage(fakeStorage: FakeStorage): FakeStorage {
  TestBed.configureTestingModule({
    providers: [{ provide: LOCAL_STORAGE, useValue: fakeStorage }],
  });

  return fakeStorage;
}
