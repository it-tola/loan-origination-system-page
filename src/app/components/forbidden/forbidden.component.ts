import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth/auth';
import { User } from '../../services/user/user';

@Component({
  selector: 'app-forbidden',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main id="main-content" tabindex="-1" class="mx-auto flex max-w-xl flex-1 flex-col justify-center px-6 py-12">
      <section class="rounded-xl border border-light-outline-variant bg-light-surface p-8 shadow-sm">
        <div class="mb-4 inline-flex size-12 items-center justify-center rounded-lg bg-danger-container text-on-danger-container">
          <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
          </svg>
        </div>
        <p class="font-mono text-mono-sm uppercase tracking-wider text-danger">403 · Access Denied</p>
        <h1 class="mt-1 font-headline text-headline-lg text-light-on-surface">
          Insufficient permissions
        </h1>
        <p class="mt-2 font-body text-body-md text-light-on-surface-variant">
          Your signed-in account does not hold the required authorization authority for this route. Refreshing your session will not grant missing permissions.
        </p>

        @if (user.currentUser(); as activeUser) {
          <div class="mt-5 rounded-lg border border-light-outline-variant bg-light-surface-container-low p-4">
            <p class="font-label text-label-sm text-light-on-surface-variant">
              Signed in as <span class="font-semibold text-light-on-surface">{{ activeUser.username }}</span>
            </p>
            <p class="mt-1 font-body text-body-sm text-light-on-surface-variant">
              Roles:
              <span class="font-mono text-mono-sm text-light-on-surface">
                {{ activeUser.roles.length ? activeUser.roles.join(', ') : 'None assigned' }}
              </span>
            </p>
            <p class="mt-1 font-body text-body-sm text-light-on-surface-variant">
              Permissions:
              <span class="font-mono text-mono-sm text-light-on-surface">
                {{ activeUser.permissions.length ? activeUser.permissions.join(', ') : 'None assigned' }}
              </span>
            </p>
          </div>
        }

        <div class="mt-6 flex flex-wrap items-center gap-3">
          <a
            routerLink="/dashboard"
            class="inline-flex min-h-11 items-center justify-center rounded-lg bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-secondary"
          >
            Back to Dashboard
          </a>
          <button
            type="button"
            (click)="signOut()"
            class="inline-flex min-h-11 items-center justify-center rounded-lg border border-light-outline-variant bg-light-surface px-4 py-2 font-label text-label-lg text-light-on-surface transition-colors hover:bg-light-surface-container-low"
          >
            Sign in with another account
          </button>
        </div>
      </section>
    </main>
  `,
})
export class ForbiddenComponent {
  protected readonly user = inject(User);
  private readonly auth = inject(AuthService);

  protected signOut(): void {
    this.auth.logout(true).subscribe();
  }
}
