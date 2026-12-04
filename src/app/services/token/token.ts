import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthTokenResponse } from '../../models/auth.models';
import { Storage } from '../storage/storage';

const REFRESH_TOKEN_KEY = 'los_refresh_token';

/**
 * Holds the short-lived access token in memory only and stores the rotating
 * refresh token in browser sessionStorage (when not fronted by an HttpOnly cookie BFF).
 * Never logs either token.
 */
@Injectable({
  providedIn: 'root',
})
export class Token {
  private readonly storage = inject(Storage);

  private readonly _accessToken = signal<string | null>(null);
  private readonly _accessTokenExpiresAt = signal<string | null>(null);
  private readonly _tokenType = signal<string>('Bearer');
  private readonly _refreshToken = signal<string | null>(this.storage.getItem(REFRESH_TOKEN_KEY));

  readonly accessToken = this._accessToken.asReadonly();
  readonly accessTokenExpiresAt = this._accessTokenExpiresAt.asReadonly();
  readonly tokenType = this._tokenType.asReadonly();
  readonly refreshToken = this._refreshToken.asReadonly();
  readonly hasRefreshToken = computed(() => Boolean(this._refreshToken()));

  setTokens(response: Pick<AuthTokenResponse, 'accessToken' | 'refreshToken' | 'accessTokenExpiresAt' | 'tokenType'>): void {
    this._accessToken.set(response.accessToken);
    this._accessTokenExpiresAt.set(response.accessTokenExpiresAt);
    this._tokenType.set(response.tokenType || 'Bearer');
    this._refreshToken.set(response.refreshToken);
    this.storage.setItem(REFRESH_TOKEN_KEY, response.refreshToken);
  }

  getAccessToken(): string | null {
    return this._accessToken();
  }

  getRefreshToken(): string | null {
    return this._refreshToken() ?? this.storage.getItem(REFRESH_TOKEN_KEY);
  }

  hasValidAccessToken(skewSeconds = 30): boolean {
    const token = this._accessToken();
    const expiresAt = this._accessTokenExpiresAt();
    if (!token || !expiresAt) {
      return false;
    }
    const expiryMs = Date.parse(expiresAt);
    if (Number.isNaN(expiryMs)) {
      return false;
    }
    return expiryMs - skewSeconds * 1000 > Date.now();
  }

  clearTokens(): void {
    this._accessToken.set(null);
    this._accessTokenExpiresAt.set(null);
    this._tokenType.set('Bearer');
    this._refreshToken.set(null);
    this.storage.removeItem(REFRESH_TOKEN_KEY);
  }
}
