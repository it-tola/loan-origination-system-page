import { Injectable, inject, signal } from '@angular/core';
import { User } from '../services/user/user';
import { Role, RoleOption } from './models';

@Injectable({ providedIn: 'root' })
export class Rbac {
  private readonly user = inject(User);

  readonly roles: RoleOption[] = [
    { value: 'ADMIN', label: 'ADMIN — System Administrator' },
    { value: 'MANAGER', label: 'MANAGER — Branch Credit' },
    { value: 'SUPERVISOR', label: 'SUPERVISOR — KYC & Review' },
    { value: 'SALE', label: 'SALE — Loan Officer' },
    { value: 'AUDIT', label: 'AUDIT — Read-Only' },
    { value: 'DBA', label: 'DBA — System & Outbox' },
    { value: 'SUPER_ADMIN', label: 'SUPER_ADMIN — Full Access' },
  ];

  /** Fallback preview role used only when no authenticated user session is loaded. */
  readonly role = signal<Role>('MANAGER');

  /** Checks authenticated backend roles when signed in; falls back to preview role otherwise. */
  can(allowed?: readonly Role[]): boolean {
    if (!allowed || allowed.length === 0) {
      return true;
    }
    const sessionUser = this.user.currentUser();
    if (sessionUser) {
      return sessionUser.roles.some((assigned) => allowed.includes(assigned as Role));
    }
    return allowed.includes(this.role());
  }
}
