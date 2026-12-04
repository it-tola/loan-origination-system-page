import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth/auth';
import { Notification } from '../services/notification/notification';
import { Permission } from '../services/permission/permission';

export const roleGuard: CanActivateFn = (route, state) => {
  const platformId = inject(PLATFORM_ID);
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const authService = inject(AuthService);
  const permissionService = inject(Permission);
  const notification = inject(Notification);
  const router = inject(Router);

  const requiredPermissions = route.data?.['permissions'] as readonly string[] | undefined;
  const requiredRoles = route.data?.['roles'] as readonly string[] | undefined;

  return authService.ensureAuthenticated().pipe(
    map((authenticated) => {
      if (!authenticated) {
        return router.createUrlTree(['/login'], {
          queryParams: state.url && state.url !== '/' ? { returnUrl: state.url } : undefined,
        });
      }

      const hasPermission = permissionService.hasAnyPermission(requiredPermissions);
      const hasRole = permissionService.hasAnyRole(requiredRoles);

      if (hasPermission && hasRole) {
        return true;
      }

      notification.warning(
        'Your account lacks the required permission for this page.',
        'Authorization Required',
      );
      return router.createUrlTree(['/forbidden']);
    }),
  );
};
