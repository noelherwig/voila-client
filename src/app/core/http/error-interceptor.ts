import { type HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

/**
 * Logs failed HTTP requests and throws the error again. The caller can then also handle it.
 * Add notifications for the user here when the app uses an API.
 *
 * @param request The outgoing HTTP request.
 * @param next The next handler in the interceptor chain.
 * @returns The response stream. A failed request gives the original error again.
 */
export const errorInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(
    catchError((error: unknown) => {
      console.error(`HTTP ${request.method} ${request.urlWithParams} failed`, error);
      return throwError(() => error);
    }),
  );
