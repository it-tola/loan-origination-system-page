import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, map, of, shareReplay, tap, throwError } from 'rxjs';
import {
  AuthTokenResponse,
  LoginRequest,
  MessageResponse,
  ResendOtpRequest,
  VerifyOtpRequest,
} from '../../models/auth.models';
import { Api } from '../api/api';
import { Token } from '../token/token';
import { User } from '../user/user';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly api = inject(Api);
  private readonly token = inject(Token);
  private readonly user = inject(User);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private inFlightRefresh$: Observable<AuthTokenResponse> | null = null;

  readonly isAuthenticated = computed(
    () => this.token.hasValidAccessToken() || this.token.hasRefreshToken(),
  );

  login(payload: LoginRequest): Observable<AuthTokenResponse> {
    const request: LoginRequest = {
      username: payload.username.trim(),
      password: payload.password,
      deviceName: payload.deviceName?.trim() || this.detectDeviceName(),
      ...(payload.location?.trim() ? { location: payload.location.trim() } : {}),
    };

    return this.api.login(request).pipe(
      tap((response) => {
        this.applyAuthSession(response);
      }),
    );
  }

  refreshSession(): Observable<AuthTokenResponse> {
    if (this.inFlightRefresh$) {
      return this.inFlightRefresh$;
    }

    const refreshToken = this.token.getRefreshToken();
    if (!refreshToken) {
      this.clearSession();
      return throwError(() => new Error('No refresh token available'));
    }

    this.inFlightRefresh$ = this.api.refresh({ refreshToken }).pipe(
      tap((response) => {
        this.applyAuthSession(response);
      }),
      catchError((error) => {
        this.clearSession();
        return throwError(() => error);
      }),
      finalize(() => {
        this.inFlightRefresh$ = null;
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    return this.inFlightRefresh$;
  }

  ensureAuthenticated(): Observable<boolean> {
    if (this.token.hasValidAccessToken()) {
      return of(true);
    }
    if (!this.token.getRefreshToken()) {
      return of(false);
    }
    return this.refreshSession().pipe(
      map(() => true),
      catchError(() => of(false)),
    );
  }

  verifyOtp(payload: VerifyOtpRequest): Observable<MessageResponse> {
    return this.api.verifyOtp({
      username: payload.username.trim(),
      otp: payload.otp.trim(),
    });
  }

  resendOtp(payload: ResendOtpRequest): Observable<MessageResponse> {
    return this.api.resendOtp({
      username: payload.username.trim(),
    });
  }

  logout(redirectToLogin = true): Observable<void> {
    const hasAccessToken = Boolean(this.token.getAccessToken());
    const request$ = hasAccessToken ? this.api.logout() : of(undefined);

    return request$.pipe(
      catchError(() => of(undefined)),
      finalize(() => {
        this.clearSession();
        if (redirectToLogin) {
          void this.router.navigate(['/login']);
        }
      }),
    );
  }

  clearSession(): void {
    this.token.clearTokens();
    this.user.clear();
  }

  private applyAuthSession(response: AuthTokenResponse): void {
    this.token.setTokens(response);
    this.user.setFromAuthResponse(response);
  }

  private detectDeviceName(): string | undefined {
    if (!this.isBrowser || typeof navigator === 'undefined') {
      return undefined;
    }
    const ua = navigator.userAgent;
    const browser = ua.includes('Edg/')
      ? 'Edge'
      : ua.includes('Chrome/')
        ? 'Chrome'
        : ua.includes('Firefox/')
          ? 'Firefox'
          : ua.includes('Safari/')
            ? 'Safari'
            : 'Browser';
    const os = ua.includes('Mac OS X')
      ? 'macOS'
      : ua.includes('Windows')
        ? 'Windows'
        : ua.includes('Linux')
          ? 'Linux'
          : ua.includes('Android')
            ? 'Android'
            : ua.includes('iPhone') || ua.includes('iPad')
              ? 'iOS'
              : '';
    return os ? `${browser} on ${os}` : browser;
  }
}
