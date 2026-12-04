import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { extractApiErrorMessage } from '../models/auth.models';
import { Notification } from '../services/notification/notification';
import { SKIP_ERROR_TOAST } from './http-context';

export const errorHandlerInterceptor: HttpInterceptorFn = (req, next) => {
  const notification = inject(Notification);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && !req.context.get(SKIP_ERROR_TOAST)) {
        if (error.status === 403) {
          notification.error(
            extractApiErrorMessage(error, 'You do not have permission to perform this action.'),
            'Access Denied',
          );
        } else if (error.status === 0 || error.status >= 500) {
          notification.error(
            extractApiErrorMessage(error, 'An unexpected server error occurred. Please try again.'),
            error.status === 0 ? 'Connection Error' : 'Server Error',
          );
        }
      }
      return throwError(() => error);
    }),
  );
};
