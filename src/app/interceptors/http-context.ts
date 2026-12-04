import { HttpContextToken } from '@angular/common/http';

/** Skip attaching the Authorization Bearer header (used for public auth endpoints). */
export const SKIP_AUTH_HEADER = new HttpContextToken<boolean>(() => false);

/** Skip automatic 401 refresh-and-retry handling (used for /auth/refresh and /auth/logout). */
export const SKIP_REFRESH_RETRY = new HttpContextToken<boolean>(() => false);

/** Skip displaying the global error toast (used when the caller renders inline alerts). */
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);
