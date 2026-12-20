import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SERVER_URL } from '@core/http/server-url';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { FakeStorage } from '@testing/fake-storage';
import { accessCodeInterceptor } from './access-code-interceptor';
import { ACCESS_CODE_STORAGE_KEY, AccessCodeStore } from './access-code-store';

const FAKE_SERVER_URL = 'https://server.example';
const ASK_URL = `${FAKE_SERVER_URL}/api/ask`;
const OTHER_HOST_URL = 'https://other.example/api/ask';

describe('accessCodeInterceptor', () => {
  describe('Header', () => {
    it('should add the access code to a request to the server', () => {
      const { httpClient, httpBackend } = setUp({ storedAccessCode: 'obvious-fake-access-code' });

      httpClient.post(ASK_URL, {}).subscribe();
      const askRequest = httpBackend.expectOne(ASK_URL);

      expect(askRequest.request.headers.get('X-Access-Code')).toBe('obvious-fake-access-code');
    });

    it('should not add a header when no access code is saved', () => {
      const { httpClient, httpBackend } = setUp();

      httpClient.post(ASK_URL, {}).subscribe();
      const askRequest = httpBackend.expectOne(ASK_URL);

      expect(askRequest.request.headers.has('X-Access-Code')).toBe(false);
    });

    it('should not send the access code to a different host', () => {
      const { httpClient, httpBackend } = setUp({ storedAccessCode: 'obvious-fake-access-code' });

      httpClient.post(OTHER_HOST_URL, {}).subscribe();
      const otherHostRequest = httpBackend.expectOne(OTHER_HOST_URL);

      expect(otherHostRequest.request.headers.has('X-Access-Code')).toBe(false);
    });

    it('should not send the access code to a host that only starts with the server URL', () => {
      const { httpClient, httpBackend } = setUp({ storedAccessCode: 'obvious-fake-access-code' });
      const lookAlikeUrl = `${FAKE_SERVER_URL}.attacker.example/api/ask`;

      httpClient.post(lookAlikeUrl, {}).subscribe();
      const lookAlikeRequest = httpBackend.expectOne(lookAlikeUrl);

      expect(lookAlikeRequest.request.headers.has('X-Access-Code')).toBe(false);
    });
  });

  describe('Rejected access code', () => {
    it('should reject the access code after a 401 from the server', () => {
      const { httpClient, httpBackend, accessCodeStore, fakeStorage } = setUp({
        storedAccessCode: 'obvious-fake-access-code',
      });
      httpClient.post(ASK_URL, {}).subscribe({ error: () => undefined });

      httpBackend.expectOne(ASK_URL).flush(null, { status: 401, statusText: 'Unauthorized' });

      expect(accessCodeStore.isAccessCodeRejected()).toBe(true);
      expect(fakeStorage.getItem(ACCESS_CODE_STORAGE_KEY)).toBeNull();
    });

    it('should open the login page after a 401 from the server', () => {
      const { httpClient, httpBackend, navigateByUrlSpy } = setUp({
        storedAccessCode: 'obvious-fake-access-code',
      });

      httpClient.post(ASK_URL, {}).subscribe({ error: () => undefined });
      httpBackend.expectOne(ASK_URL).flush(null, { status: 401, statusText: 'Unauthorized' });

      expect(navigateByUrlSpy).toHaveBeenCalledWith('/login');
    });

    it('should stay on the page after a different error of the server', () => {
      const { httpClient, httpBackend, navigateByUrlSpy } = setUp({
        storedAccessCode: 'obvious-fake-access-code',
      });

      httpClient.post(ASK_URL, {}).subscribe({ error: () => undefined });
      httpBackend.expectOne(ASK_URL).flush(null, { status: 502, statusText: 'Bad Gateway' });

      expect(navigateByUrlSpy).not.toHaveBeenCalled();
    });

    it('should pass the 401 to the caller', () => {
      const { httpClient, httpBackend } = setUp({ storedAccessCode: 'obvious-fake-access-code' });
      let errorStatus: number | undefined;
      httpClient
        .post(ASK_URL, {})
        .subscribe({ error: (error: { status: number }) => (errorStatus = error.status) });

      httpBackend.expectOne(ASK_URL).flush(null, { status: 401, statusText: 'Unauthorized' });

      expect(errorStatus).toBe(401);
    });

    it('should keep the access code after a different error of the server', () => {
      const { httpClient, httpBackend, accessCodeStore } = setUp({
        storedAccessCode: 'obvious-fake-access-code',
      });
      httpClient.post(ASK_URL, {}).subscribe({ error: () => undefined });

      httpBackend.expectOne(ASK_URL).flush(null, { status: 502, statusText: 'Bad Gateway' });

      expect(accessCodeStore.hasAccessCode()).toBe(true);
    });

    it('should keep the access code after a 401 from a different host', () => {
      const { httpClient, httpBackend, accessCodeStore } = setUp({
        storedAccessCode: 'obvious-fake-access-code',
      });
      httpClient.post(OTHER_HOST_URL, {}).subscribe({ error: () => undefined });

      httpBackend
        .expectOne(OTHER_HOST_URL)
        .flush(null, { status: 401, statusText: 'Unauthorized' });

      expect(accessCodeStore.hasAccessCode()).toBe(true);
    });

    it('should pass a network error to the caller and keep the access code', () => {
      const { httpClient, httpBackend, accessCodeStore } = setUp({
        storedAccessCode: 'obvious-fake-access-code',
      });
      let errorStatus: number | undefined;
      httpClient
        .post(ASK_URL, {})
        .subscribe({ error: (error: { status: number }) => (errorStatus = error.status) });

      httpBackend.expectOne(ASK_URL).error(new ProgressEvent('error'));

      expect(errorStatus).toBe(0);
      expect(accessCodeStore.hasAccessCode()).toBe(true);
    });
  });
});

function setUp(options: { storedAccessCode?: string } = {}) {
  const fakeStorage = new FakeStorage(
    options.storedAccessCode ? { [ACCESS_CODE_STORAGE_KEY]: options.storedAccessCode } : {},
  );
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([accessCodeInterceptor])),
      provideHttpClientTesting(),
      provideRouter([]),
      { provide: LOCAL_STORAGE, useValue: fakeStorage },
      { provide: SERVER_URL, useValue: FAKE_SERVER_URL },
    ],
  });

  const navigateByUrlSpy = vi
    .spyOn(TestBed.inject(Router), 'navigateByUrl')
    .mockResolvedValue(true);

  return {
    httpClient: TestBed.inject(HttpClient),
    httpBackend: TestBed.inject(HttpTestingController),
    accessCodeStore: TestBed.inject(AccessCodeStore),
    fakeStorage,
    navigateByUrlSpy,
  };
}
