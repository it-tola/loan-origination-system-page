import { Injectable, computed, inject } from '@angular/core';
import { User } from '../user/user';

@Injectable({
  providedIn: 'root',
})
export class Permission {
  private readonly user = inject(User);

  readonly roles = this.user.roles;
  readonly permissions = this.user.permissions;

  readonly canManageAuthorization = computed(() => this.hasPermission('AUTHORIZATION:WRITE'));
  readonly canReadCustomers = computed(() => this.hasPermission('CUSTOMER:READ'));
  readonly canWriteCustomers = computed(() => this.hasPermission('CUSTOMER:WRITE'));

  hasPermission(code: string): boolean {
    const target = code.trim().toUpperCase();
    return this.user.permissions().some((permission) => permission.toUpperCase() === target);
  }

  hasAnyPermission(codes?: readonly string[]): boolean {
    if (!codes || codes.length === 0) {
      return true;
    }
    return codes.some((code) => this.hasPermission(code));
  }

  hasAllPermissions(codes?: readonly string[]): boolean {
    if (!codes || codes.length === 0) {
      return true;
    }
    return codes.every((code) => this.hasPermission(code));
  }

  hasRole(role: string): boolean {
    const target = role.trim().toUpperCase();
    return this.user.roles().some((assigned) => assigned.toUpperCase() === target);
  }

  hasAnyRole(roles?: readonly string[]): boolean {
    if (!roles || roles.length === 0) {
      return true;
    }
    return roles.some((role) => this.hasRole(role));
  }
}
