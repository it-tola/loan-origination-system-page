import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  SKIP_AUTH_HEADER,
  SKIP_ERROR_TOAST,
  SKIP_REFRESH_RETRY,
} from '../../interceptors/http-context';
import {
  ApiPermission,
  ApiRole,
  ApiUser,
  AssignRolesRequest,
  AuthTokenResponse,
  CreatePermissionRequest,
  CreateRoleRequest,
  CreateUserRequest,
  LoginRequest,
  MessageResponse,
  RefreshTokenRequest,
  ResendOtpRequest,
  VerifyOtpRequest,
} from '../../models/auth.models';

@Injectable({
  providedIn: 'root',
})
export class Api {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  login(payload: LoginRequest): Observable<AuthTokenResponse> {
    return this.http.post<AuthTokenResponse>(`${this.baseUrl}/auth/login`, payload, {
      context: new HttpContext()
        .set(SKIP_AUTH_HEADER, true)
        .set(SKIP_REFRESH_RETRY, true)
        .set(SKIP_ERROR_TOAST, true),
    });
  }

  refresh(payload: RefreshTokenRequest): Observable<AuthTokenResponse> {
    return this.http.post<AuthTokenResponse>(`${this.baseUrl}/auth/refresh`, payload, {
      context: new HttpContext()
        .set(SKIP_AUTH_HEADER, true)
        .set(SKIP_REFRESH_RETRY, true)
        .set(SKIP_ERROR_TOAST, true),
    });
  }

  verifyOtp(payload: VerifyOtpRequest): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.baseUrl}/auth/verify-otp`, payload, {
      context: new HttpContext()
        .set(SKIP_AUTH_HEADER, true)
        .set(SKIP_REFRESH_RETRY, true)
        .set(SKIP_ERROR_TOAST, true),
    });
  }

  resendOtp(payload: ResendOtpRequest): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.baseUrl}/auth/resend-otp`, payload, {
      context: new HttpContext()
        .set(SKIP_AUTH_HEADER, true)
        .set(SKIP_REFRESH_RETRY, true)
        .set(SKIP_ERROR_TOAST, true),
    });
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/auth/logout`, null, {
      context: new HttpContext()
        .set(SKIP_REFRESH_RETRY, true)
        .set(SKIP_ERROR_TOAST, true),
    });
  }

  getUsers(): Observable<ApiUser[]> {
    return this.http.get<ApiUser[]>(`${this.baseUrl}/admin/users`);
  }

  createUser(payload: CreateUserRequest): Observable<ApiUser> {
    return this.http.post<ApiUser>(`${this.baseUrl}/admin/users`, payload, {
      context: new HttpContext().set(SKIP_ERROR_TOAST, true),
    });
  }

  getRoles(): Observable<ApiRole[]> {
    return this.http.get<ApiRole[]>(`${this.baseUrl}/admin/roles`);
  }

  createRole(payload: CreateRoleRequest): Observable<ApiRole> {
    return this.http.post<ApiRole>(`${this.baseUrl}/admin/roles`, payload, {
      context: new HttpContext().set(SKIP_ERROR_TOAST, true),
    });
  }

  getPermissions(): Observable<ApiPermission[]> {
    return this.http.get<ApiPermission[]>(`${this.baseUrl}/admin/permissions`);
  }

  createPermission(payload: CreatePermissionRequest): Observable<ApiPermission> {
    return this.http.post<ApiPermission>(`${this.baseUrl}/admin/permissions`, payload, {
      context: new HttpContext().set(SKIP_ERROR_TOAST, true),
    });
  }

  assignUserRoles(userId: string, payload: AssignRolesRequest): Observable<ApiUser> {
    return this.http.put<ApiUser>(`${this.baseUrl}/admin/users/${userId}/roles`, payload, {
      context: new HttpContext().set(SKIP_ERROR_TOAST, true),
    });
  }
}
