import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { errorInterceptor } from './error-interceptor';

describe('errorInterceptor', () => {
  let httpClient: HttpClient;
  let httpBackend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    httpClient = TestBed.inject(HttpClient);
    httpBackend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpBackend.verify());

  it('should pass successful responses through', () => {
    let responseBody: unknown;
    httpClient.get('/api/health').subscribe((response) => (responseBody = response));

    httpBackend.expectOne('/api/health').flush({ ok: true });

    expect(responseBody).toEqual({ ok: true });
  });

  it('should log failed requests and rethrow the error', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let errorStatus: number | undefined;
    httpClient
      .get('/api/health')
      .subscribe({ error: (error: { status: number }) => (errorStatus = error.status) });

    httpBackend.expectOne('/api/health').flush(null, { status: 500, statusText: 'Server Error' });

    expect(errorStatus).toBe(500);
    expect(consoleErrorSpy).toHaveBeenCalledWith('HTTP GET /api/health failed', expect.anything());
  });
});
