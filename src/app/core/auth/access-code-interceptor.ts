import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { SERVER_URL } from '@core/http/server-url';
import { catchError, throwError } from 'rxjs';
import { AccessCodeStore } from './access-code-store';

/**
 * Adds the access code in the header `X-Access-Code` to each request to the server. After a 401
 * of the server, it forgets the code and opens the login page. Other hosts never get the code.
 *
 * @param request The outgoing HTTP request.
 * @param next The next handler in the interceptor chain.
 * @returns The response stream. A failed request gives the original error again.
 */
export const accessCodeInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(`${inject(SERVER_URL)}/`)) {
    return next(request);
  }

  const accessCodeStore = inject(AccessCodeStore);
  const router = inject(Router);
  const accessCode = accessCodeStore.accessCode();
  const serverRequest = accessCode
    ? request.clone({ setHeaders: { 'X-Access-Code': accessCode } })
    : request;

  return next(serverRequest).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        accessCodeStore.rejectAccessCode();
        void router.navigateByUrl('/login');
      }

      return throwError(() => error);
    }),
  );
};
