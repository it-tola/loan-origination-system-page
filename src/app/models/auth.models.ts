import { HttpErrorResponse } from '@angular/common/http';

export type UserStatus = 'ACTIVE' | 'DISABLED' | 'LOCKED';

export interface LoginRequest {
  username: string;
  password: string;
  deviceName?: string;
  location?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface VerifyOtpRequest {
  username: string;
  otp: string;
}

export interface ResendOtpRequest {
  username: string;
}

export interface AuthTokenResponse {
  tokenType: string;
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  userId: string;
  username: string;
  roles: string[];
  permissions: string[];
}

export interface MessageResponse {
  message: string;
}

export interface SessionUser {
  userId: string;
  username: string;
  roles: string[];
  permissions: string[];
}

export interface ApiUser {
  id: string;
  username: string;
  email: string;
  fullName?: string | null;
  phoneNumber?: string | null;
  status: UserStatus;
  roleIds: string[];
  failedLoginAttempts?: number;
  lockedUntil?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiRole {
  id: string;
  name: string;
  description?: string | null;
  permissionIds: string[];
  active: boolean;
  systemRole: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiPermission {
  id: string;
  code: string;
  resource: string;
  action: string;
  description?: string | null;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  fullName?: string;
  phoneNumber?: string;
  roleIds?: string[];
}

export interface CreateRoleRequest {
  name: string;
  description?: string;
  permissionIds?: string[];
}

export interface CreatePermissionRequest {
  code: string;
  resource: string;
  action: string;
  description?: string;
}

export interface AssignRolesRequest {
  roleIds: string[];
}

export interface ApiErrorResponse<T = Record<string, string>> {
  success: boolean;
  status: number;
  message: string;
  errors?: T;
  timeStamp?: string;
}

export function extractApiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Unable to reach the authentication server. Verify the API is running and CORS is enabled.';
    }
    const body = error.error as Partial<ApiErrorResponse> | string | null | undefined;
    if (body && typeof body === 'object' && typeof body.message === 'string' && body.message.trim()) {
      return body.message.trim();
    }
    if (typeof body === 'string' && body.trim()) {
      return body.trim();
    }
    if (error.statusText && error.statusText !== 'Unknown Error') {
      return error.statusText;
    }
  }
  return fallback;
}

export function extractFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof HttpErrorResponse)) {
    return {};
  }
  const body = error.error as Partial<ApiErrorResponse<Record<string, string>>> | null | undefined;
  if (!body || typeof body !== 'object' || !body.errors || typeof body.errors !== 'object') {
    return {};
  }
  const entries = Object.entries(body.errors).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].trim().length > 0,
  );
  return Object.fromEntries(entries);
}
