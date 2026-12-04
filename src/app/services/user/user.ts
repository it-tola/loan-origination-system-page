import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthTokenResponse, SessionUser } from '../../models/auth.models';
import { Storage } from '../storage/storage';

const SESSION_USER_KEY = 'los_session_user';

@Injectable({
  providedIn: 'root',
})
export class User {
  private readonly storage = inject(Storage);
  private readonly _currentUser = signal<SessionUser | null>(this.storage.getJson<SessionUser>(SESSION_USER_KEY));

  readonly currentUser = this._currentUser.asReadonly();
  readonly userId = computed(() => this._currentUser()?.userId ?? null);
  readonly username = computed(() => this._currentUser()?.username ?? null);
  readonly roles = computed(() => this._currentUser()?.roles ?? []);
  readonly permissions = computed(() => this._currentUser()?.permissions ?? []);
  readonly initials = computed(() => {
    const name = this._currentUser()?.username?.trim();
    if (!name) {
      return 'U';
    }
    const parts = name.split(/[\s._-]+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  });

  setFromAuthResponse(response: Pick<AuthTokenResponse, 'userId' | 'username' | 'roles' | 'permissions'>): void {
    const sessionUser: SessionUser = {
      userId: response.userId,
      username: response.username,
      roles: [...(response.roles ?? [])],
      permissions: [...(response.permissions ?? [])],
    };
    this._currentUser.set(sessionUser);
    this.storage.setJson(SESSION_USER_KEY, sessionUser);
  }

  clear(): void {
    this._currentUser.set(null);
    this.storage.removeItem(SESSION_USER_KEY);
  }
}
