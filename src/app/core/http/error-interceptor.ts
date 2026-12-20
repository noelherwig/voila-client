import { type HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

/**
 * Logs failed HTTP requests and throws the error again. The caller then shows a message for the
 * user, for example the question error of the order analysis.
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
