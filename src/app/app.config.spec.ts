import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { appConfig } from './app.config';
import { GlobalErrorHandler } from './core/error-handling/global-error-handler';

describe('appConfig', () => {
  it('should handle unhandled errors with the global error handler', () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });

    const errorHandler = TestBed.inject(ErrorHandler);

    expect(errorHandler).toBeInstanceOf(GlobalErrorHandler);
  });
});
