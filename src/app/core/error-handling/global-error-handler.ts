import { type ErrorHandler, Injectable } from '@angular/core';

/**
 * Handles all unhandled errors of the app.
 * Connect an error-monitoring service here when the app needs one.
 */
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  /**
   * Writes an unhandled error to the console.
   *
   * @param error The error that no other code handled.
   */
  handleError(error: unknown): void {
    console.error('Unhandled error', error);
  }
}
