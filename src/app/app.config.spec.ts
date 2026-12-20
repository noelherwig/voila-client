import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { FakeStorage } from '@testing/fake-storage';
import { appConfig } from './app.config';
import { ACCESS_CODE_STORAGE_KEY } from './core/access-code/access-code-store';
import { GlobalErrorHandler } from './core/error-handling/global-error-handler';
import { SERVER_URL } from './core/http/server-url';

describe('appConfig', () => {
  it('should handle unhandled errors with the global error handler', () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });

    const errorHandler = TestBed.inject(ErrorHandler);

    expect(errorHandler).toBeInstanceOf(GlobalErrorHandler);
  });

  it('should send the access code with each request to the server', () => {
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        provideHttpClientTesting(),
        {
          provide: LOCAL_STORAGE,
          useValue: new FakeStorage({ [ACCESS_CODE_STORAGE_KEY]: 'obvious-fake-access-code' }),
        },
        { provide: SERVER_URL, useValue: 'https://server.example' },
      ],
    });
    const httpClient = TestBed.inject(HttpClient);
    const httpBackend = TestBed.inject(HttpTestingController);

    httpClient.post('https://server.example/api/ask', {}).subscribe();
    const askRequest = httpBackend.expectOne('https://server.example/api/ask');

    expect(askRequest.request.headers.get('X-Access-Code')).toBe('obvious-fake-access-code');
  });
});
