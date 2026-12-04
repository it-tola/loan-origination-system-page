import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { extractApiErrorMessage } from '../../models/auth.models';
import { AuthService } from '../../services/auth/auth';
import { Notification } from '../../services/notification/notification';

type AuthMode = 'login' | 'otp';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly notification = inject(Notification);
  private readonly destroyRef = inject(DestroyRef);

  private readonly loginUsernameEl = viewChild<ElementRef<HTMLInputElement>>('loginUsernameEl');
  private readonly loginPasswordEl = viewChild<ElementRef<HTMLInputElement>>('loginPasswordEl');
  private readonly otpUsernameEl = viewChild<ElementRef<HTMLInputElement>>('otpUsernameEl');
  private readonly otpCodeEl = viewChild<ElementRef<HTMLInputElement>>('otpCodeEl');

  protected readonly apiUrl = environment.apiUrl;
  protected readonly mode = signal<AuthMode>('login');
  protected readonly submitting = signal(false);
  protected readonly resendingOtp = signal(false);
  protected readonly resendCooldown = signal(0);
  protected readonly showLoginPassword = signal(false);
  protected readonly showSessionMeta = signal(false);
  protected readonly loginSubmitted = signal(false);
  protected readonly otpSubmitted = signal(false);
  protected readonly alertError = signal<string | null>(null);
  protected readonly alertStatus = signal<string | null>(null);

  protected readonly loginForm = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]],
    deviceName: [''],
    location: [''],
  });

  protected readonly otpForm = this.fb.group({
    username: ['', [Validators.required]],
    otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  private cooldownTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.cooldownTimer !== null) {
        clearInterval(this.cooldownTimer);
      }
    });
  }

  protected showLoginError(control: AbstractControl): boolean {
    return control.invalid && (control.touched || this.loginSubmitted());
  }

  protected showOtpError(control: AbstractControl): boolean {
    return control.invalid && (control.touched || this.otpSubmitted());
  }

  protected toggleShowPassword(): void {
    this.showLoginPassword.update((shown) => !shown);
  }

  protected toggleSessionMeta(): void {
    this.showSessionMeta.update((open) => !open);
  }

  protected switchToOtp(prefillUsername?: string): void {
    const username = (prefillUsername ?? this.loginForm.controls.username.value).trim();
    this.mode.set('otp');
    this.otpSubmitted.set(false);
    this.alertError.set(null);
    this.alertStatus.set(null);
    if (username) {
      this.otpForm.controls.username.setValue(username);
    }
    this.otpForm.controls.otp.reset('');
    queueMicrotask(() => {
      if (username) {
        this.otpCodeEl()?.nativeElement.focus();
      } else {
        this.otpUsernameEl()?.nativeElement.focus();
      }
    });
  }

  protected switchToLogin(prefillUsername?: string): void {
    const username = (prefillUsername ?? this.otpForm.controls.username.value).trim();
    this.mode.set('login');
    this.loginSubmitted.set(false);
    this.alertError.set(null);
    if (username) {
      this.loginForm.controls.username.setValue(username);
    }
    this.loginForm.controls.password.reset('');
    queueMicrotask(() => {
      if (username) {
        this.loginPasswordEl()?.nativeElement.focus();
      } else {
        this.loginUsernameEl()?.nativeElement.focus();
      }
    });
  }

  protected submitLogin(): void {
    if (this.submitting()) {
      return;
    }
    this.loginSubmitted.set(true);
    this.alertError.set(null);
    this.alertStatus.set(null);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.focusFirstInvalidLoginField();
      return;
    }

    const { username, password, deviceName, location } = this.loginForm.getRawValue();
    this.submitting.set(true);

    this.auth
      .login({ username, password, deviceName, location })
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: (response) => {
          this.notification.success(`Signed in as ${response.username}.`, 'Welcome back');
          const returnUrl = this.safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'));
          void this.router.navigateByUrl(returnUrl);
        },
        error: (error: unknown) => {
          const message = extractApiErrorMessage(error, 'Sign-in failed. Please try again.');
          if (error instanceof HttpErrorResponse && error.status === 423) {
            this.switchToOtp(username);
            this.alertError.set(
              `${message} Enter the 6-digit verification code sent to your registered email.`,
            );
            return;
          }
          if (error instanceof HttpErrorResponse && error.status === 429) {
            this.alertError.set(
              'Too many failed sign-in attempts from this IP address. Please wait before trying again.',
            );
            return;
          }
          this.alertError.set(message);
        },
      });
  }

  protected submitOtp(): void {
    if (this.submitting()) {
      return;
    }
    this.otpSubmitted.set(true);
    this.alertError.set(null);
    this.alertStatus.set(null);

    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      if (this.otpForm.controls.username.invalid) {
        this.otpUsernameEl()?.nativeElement.focus();
      } else {
        this.otpCodeEl()?.nativeElement.focus();
      }
      return;
    }

    const { username, otp } = this.otpForm.getRawValue();
    this.submitting.set(true);

    this.auth
      .verifyOtp({ username, otp })
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: (response) => {
          const message = response.message || 'Account verified and unlocked.';
          this.notification.success(message, 'Account Unlocked');
          this.switchToLogin(username);
          this.alertStatus.set(`${message} Sign in with your password to continue.`);
        },
        error: (error: unknown) => {
          this.alertError.set(
            extractApiErrorMessage(error, 'Invalid or expired verification code.'),
          );
        },
      });
  }

  protected resendOtp(): void {
    if (this.resendingOtp() || this.resendCooldown() > 0) {
      return;
    }
    this.alertError.set(null);
    this.alertStatus.set(null);

    const usernameControl = this.otpForm.controls.username;
    if (usernameControl.invalid) {
      usernameControl.markAsTouched();
      this.otpUsernameEl()?.nativeElement.focus();
      this.alertError.set('Enter your username or email before requesting a new code.');
      return;
    }

    this.resendingOtp.set(true);
    this.auth
      .resendOtp({ username: usernameControl.value })
      .pipe(finalize(() => this.resendingOtp.set(false)))
      .subscribe({
        next: (response) => {
          this.alertStatus.set(response.message || 'Verification code sent.');
          this.startResendCooldown(60);
        },
        error: (error: unknown) => {
          this.alertError.set(
            extractApiErrorMessage(error, 'Unable to resend verification code.'),
          );
          if (error instanceof HttpErrorResponse && error.status === 429) {
            this.startResendCooldown(60);
          }
        },
      });
  }

  private startResendCooldown(seconds: number): void {
    if (this.cooldownTimer !== null) {
      clearInterval(this.cooldownTimer);
    }
    this.resendCooldown.set(seconds);
    this.cooldownTimer = setInterval(() => {
      const next = this.resendCooldown() - 1;
      if (next <= 0) {
        this.resendCooldown.set(0);
        if (this.cooldownTimer !== null) {
          clearInterval(this.cooldownTimer);
          this.cooldownTimer = null;
        }
      } else {
        this.resendCooldown.set(next);
      }
    }, 1000);
  }

  private focusFirstInvalidLoginField(): void {
    if (this.loginForm.controls.username.invalid) {
      this.loginUsernameEl()?.nativeElement.focus();
      return;
    }
    if (this.loginForm.controls.password.invalid) {
      this.loginPasswordEl()?.nativeElement.focus();
    }
  }

  private safeReturnUrl(raw: string | null): string {
    if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/login')) {
      return '/dashboard';
    }
    return raw;
  }
}
