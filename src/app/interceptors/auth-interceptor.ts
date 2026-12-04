import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../services/auth/auth';
import { Token } from '../services/token/token';
import { SKIP_AUTH_HEADER, SKIP_REFRESH_RETRY } from './http-context';

const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/refresh', '/auth/verify-otp', '/auth/resend-otp'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const tokenService = inject(Token);
  const authService = inject(AuthService);
  const router = inject(Router);

  const relativePath = req.url.slice(environment.apiUrl.length);
  const isPublicAuthRoute = PUBLIC_AUTH_PATHS.some((path) => relativePath.startsWith(path));
  const isLogoutRoute = relativePath.startsWith('/auth/logout');
  const skipAuthHeader = req.context.get(SKIP_AUTH_HEADER) || isPublicAuthRoute;
  const skipRefreshRetry = req.context.get(SKIP_REFRESH_RETRY) || isPublicAuthRoute || isLogoutRoute;

  const accessToken = tokenService.getAccessToken();
  const outgoingReq =
    !skipAuthHeader && accessToken
      ? req.clone({ setHeaders: { Authorization: `Bearer ${accessToken}` } })
      : req;

  return next(outgoingReq).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401 || skipRefreshRetry) {
        return throwError(() => error);
      }

      if (!tokenService.getRefreshToken()) {
        authService.clearSession();
        void navigateToLogin(router);
        return throwError(() => error);
      }

      return authService.refreshSession().pipe(
        switchMap((refreshed) => {
          const retriedReq = req.clone({
            setHeaders: { Authorization: `Bearer ${refreshed.accessToken}` },
            context: req.context.set(SKIP_REFRESH_RETRY, true),
          });
          return next(retriedReq);
        }),
        catchError((refreshError: unknown) => {
          authService.clearSession();
          void navigateToLogin(router);
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};

function navigateToLogin(router: Router): Promise<boolean> {
  const currentUrl = router.url;
  if (currentUrl.startsWith('/login')) {
    return Promise.resolve(true);
  }
  return router.navigate(['/login'], {
    queryParams: currentUrl && currentUrl !== '/' ? { returnUrl: currentUrl } : undefined,
  });
}
