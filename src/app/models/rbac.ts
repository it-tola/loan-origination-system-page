import { Injectable, signal } from '@angular/core';
import { Role, RoleOption } from './models';

@Injectable({ providedIn: 'root' })
export class Rbac {
  readonly roles: RoleOption[] = [
    { value: 'MANAGER',     label: 'MANAGER — Branch Credit' },
    { value: 'SUPERVISOR',  label: 'SUPERVISOR — KYC & Review' },
    { value: 'SALE',        label: 'SALE — Loan Officer' },
    { value: 'AUDIT',       label: 'AUDIT — Read-Only' },
    { value: 'DBA',         label: 'DBA — System & Outbox' },
    { value: 'SUPER_ADMIN', label: 'SUPER_ADMIN — Full Access' },
  ];

  /** Active role (preview switcher). Replace with your auth service's role in production. */
  readonly role = signal<Role>('MANAGER');

  /** No list = visible to everyone. Reads the role signal, so templates/computeds stay reactive. */
  can(allowed?: readonly Role[]): boolean {
    return !allowed || allowed.includes(this.role());
  }
}
