import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormsModule,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import {
  ApiPermission,
  ApiRole,
  ApiUser,
  UserStatus,
  extractApiErrorMessage,
  extractFieldErrors,
} from '../../models/auth.models';
import { Api } from '../../services/api/api';
import { Notification } from '../../services/notification/notification';

type AdminTab = 'users' | 'roles' | 'permissions';

@Component({
  selector: 'app-admin-users',
  imports: [ReactiveFormsModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-users.component.html',
})
export class AdminUsersComponent implements OnInit {
  private readonly api = inject(Api);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly notification = inject(Notification);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly regUsernameEl = viewChild<ElementRef<HTMLInputElement>>('regUsernameEl');
  private readonly regEmailEl = viewChild<ElementRef<HTMLInputElement>>('regEmailEl');
  private readonly regPasswordEl = viewChild<ElementRef<HTMLInputElement>>('regPasswordEl');
  private readonly roleNameEl = viewChild<ElementRef<HTMLInputElement>>('roleNameEl');
  private readonly permCodeEl = viewChild<ElementRef<HTMLInputElement>>('permCodeEl');
  private readonly assignRolesDialogEl = viewChild<ElementRef<HTMLDialogElement>>('assignRolesDialog');

  protected readonly activeTab = signal<AdminTab>('users');
  protected readonly loadingDirectory = signal(false);
  protected readonly loadError = signal<string | null>(null);

  protected readonly users = signal<ApiUser[]>([]);
  protected readonly roles = signal<ApiRole[]>([]);
  protected readonly permissions = signal<ApiPermission[]>([]);
  protected readonly userSearch = signal('');

  // Create User form state
  protected readonly selectedNewUserRoleIds = signal<string[]>([]);
  protected readonly showRegPassword = signal(false);
  protected readonly creatingUser = signal(false);
  protected readonly userSubmitted = signal(false);
  protected readonly userFormError = signal<string | null>(null);
  protected readonly userServerFieldErrors = signal<Record<string, string>>({});

  // Create Role form state
  protected readonly selectedNewRolePermissionIds = signal<string[]>([]);
  protected readonly creatingRole = signal(false);
  protected readonly roleSubmitted = signal(false);
  protected readonly roleFormError = signal<string | null>(null);

  // Create Permission form state
  protected readonly creatingPermission = signal(false);
  protected readonly permissionSubmitted = signal(false);
  protected readonly permissionFormError = signal<string | null>(null);
  private resourceActionManuallyEdited = false;

  // Assign Roles modal state
  protected readonly editingUser = signal<ApiUser | null>(null);
  protected readonly modalRoleIds = signal<string[]>([]);
  protected readonly savingUserRoles = signal(false);
  protected readonly modalError = signal<string | null>(null);

  protected readonly createUserForm = this.fb.group({
    username: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(12)]],
    fullName: [''],
    phoneNumber: [''],
  });

  protected readonly createRoleForm = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
  });

  protected readonly createPermissionForm = this.fb.group({
    code: ['', [Validators.required]],
    resource: ['', [Validators.required]],
    action: ['', [Validators.required]],
    description: [''],
  });

  protected readonly roleNameById = computed(() => {
    const map = new Map<string, string>();
    for (const role of this.roles()) {
      map.set(role.id, role.name);
    }
    return map;
  });

  protected readonly permissionCodeById = computed(() => {
    const map = new Map<string, string>();
    for (const permission of this.permissions()) {
      map.set(permission.id, permission.code);
    }
    return map;
  });

  protected readonly filteredUsers = computed(() => {
    const q = this.userSearch().trim().toLowerCase();
    if (!q) {
      return this.users();
    }
    return this.users().filter((item) =>
      `${item.username} ${item.email} ${item.fullName ?? ''}`.toLowerCase().includes(q),
    );
  });

  protected readonly activeUsersCount = computed(
    () => this.users().filter((u) => u.status === 'ACTIVE').length,
  );
  protected readonly lockedUsersCount = computed(
    () => this.users().filter((u) => u.status === 'LOCKED').length,
  );

  ngOnInit(): void {
    if (this.isBrowser) {
      this.loadAll();
    }
  }

  protected loadAll(): void {
    this.loadingDirectory.set(true);
    this.loadError.set(null);

    forkJoin({
      users: this.api.getUsers(),
      roles: this.api.getRoles(),
      permissions: this.api.getPermissions(),
    })
      .pipe(finalize(() => this.loadingDirectory.set(false)))
      .subscribe({
        next: ({ users, roles, permissions }) => {
          this.users.set(users);
          this.roles.set(roles);
          this.permissions.set(permissions);
        },
        error: (error: unknown) => {
          this.loadError.set(
            extractApiErrorMessage(
              error,
              'Failed to load users, roles, and permissions. Verify you hold AUTHORIZATION:WRITE.',
            ),
          );
        },
      });
  }

  protected selectTab(tab: AdminTab): void {
    this.activeTab.set(tab);
  }

  protected showControlError(control: AbstractControl, submitted: boolean, serverKey?: string): boolean {
    const hasServerError = Boolean(serverKey && this.userServerFieldErrors()[serverKey]);
    return hasServerError || (control.invalid && (control.touched || submitted));
  }

  protected toggleRegPassword(): void {
    this.showRegPassword.update((shown) => !shown);
  }

  protected toggleNewUserRole(roleId: string, checked: boolean): void {
    this.selectedNewUserRoleIds.update((ids) =>
      checked ? [...new Set([...ids, roleId])] : ids.filter((id) => id !== roleId),
    );
  }

  protected toggleNewRolePermission(permissionId: string, checked: boolean): void {
    this.selectedNewRolePermissionIds.update((ids) =>
      checked ? [...new Set([...ids, permissionId])] : ids.filter((id) => id !== permissionId),
    );
  }

  protected toggleModalRole(roleId: string, checked: boolean): void {
    this.modalRoleIds.update((ids) =>
      checked ? [...new Set([...ids, roleId])] : ids.filter((id) => id !== roleId),
    );
  }

  protected onPermissionCodeInput(): void {
    if (this.resourceActionManuallyEdited) {
      return;
    }
    const raw = this.createPermissionForm.controls.code.value.trim().toUpperCase();
    const parts = raw.split(':');
    if (parts.length === 2 && parts[0] && parts[1]) {
      this.createPermissionForm.controls.resource.setValue(parts[0], { emitEvent: false });
      this.createPermissionForm.controls.action.setValue(parts[1], { emitEvent: false });
    }
  }

  protected onResourceOrActionManualEdit(): void {
    this.resourceActionManuallyEdited = true;
  }

  protected submitCreateUser(): void {
    if (this.creatingUser()) {
      return;
    }
    this.userSubmitted.set(true);
    this.userFormError.set(null);
    this.userServerFieldErrors.set({});

    if (this.createUserForm.invalid) {
      this.createUserForm.markAllAsTouched();
      this.focusFirstInvalidUserField();
      return;
    }

    const raw = this.createUserForm.getRawValue();
    this.creatingUser.set(true);

    this.api
      .createUser({
        username: raw.username.trim(),
        email: raw.email.trim(),
        password: raw.password,
        ...(raw.fullName.trim() ? { fullName: raw.fullName.trim() } : {}),
        ...(raw.phoneNumber.trim() ? { phoneNumber: raw.phoneNumber.trim() } : {}),
        roleIds: this.selectedNewUserRoleIds(),
      })
      .pipe(finalize(() => this.creatingUser.set(false)))
      .subscribe({
        next: (created) => {
          this.users.update((list) => [created, ...list]);
          this.createUserForm.reset({
            username: '',
            email: '',
            password: '',
            fullName: '',
            phoneNumber: '',
          });
          this.selectedNewUserRoleIds.set([]);
          this.userSubmitted.set(false);
          this.showRegPassword.set(false);
          this.notification.success(
            `Registered user "${created.username}" (${created.email}).`,
            'User Registered',
          );
        },
        error: (error: unknown) => {
          this.userServerFieldErrors.set(extractFieldErrors(error));
          this.userFormError.set(
            extractApiErrorMessage(error, 'Could not register user.'),
          );
        },
      });
  }

  protected submitCreateRole(): void {
    if (this.creatingRole()) {
      return;
    }
    this.roleSubmitted.set(true);
    this.roleFormError.set(null);

    if (this.createRoleForm.invalid) {
      this.createRoleForm.markAllAsTouched();
      this.roleNameEl()?.nativeElement.focus();
      return;
    }

    const raw = this.createRoleForm.getRawValue();
    this.creatingRole.set(true);

    this.api
      .createRole({
        name: raw.name.trim().toUpperCase(),
        ...(raw.description.trim() ? { description: raw.description.trim() } : {}),
        permissionIds: this.selectedNewRolePermissionIds(),
      })
      .pipe(finalize(() => this.creatingRole.set(false)))
      .subscribe({
        next: (created) => {
          this.roles.update((list) => [...list, created]);
          this.createRoleForm.reset({ name: '', description: '' });
          this.selectedNewRolePermissionIds.set([]);
          this.roleSubmitted.set(false);
          this.notification.success(`Created role "${created.name}".`, 'Role Created');
        },
        error: (error: unknown) => {
          this.roleFormError.set(extractApiErrorMessage(error, 'Could not create role.'));
        },
      });
  }

  protected submitCreatePermission(): void {
    if (this.creatingPermission()) {
      return;
    }
    this.permissionSubmitted.set(true);
    this.permissionFormError.set(null);

    if (this.createPermissionForm.invalid) {
      this.createPermissionForm.markAllAsTouched();
      this.permCodeEl()?.nativeElement.focus();
      return;
    }

    const raw = this.createPermissionForm.getRawValue();
    this.creatingPermission.set(true);

    this.api
      .createPermission({
        code: raw.code.trim().toUpperCase(),
        resource: raw.resource.trim().toUpperCase(),
        action: raw.action.trim().toUpperCase(),
        ...(raw.description.trim() ? { description: raw.description.trim() } : {}),
      })
      .pipe(finalize(() => this.creatingPermission.set(false)))
      .subscribe({
        next: (created) => {
          this.permissions.update((list) => [...list, created]);
          this.createPermissionForm.reset({
            code: '',
            resource: '',
            action: '',
            description: '',
          });
          this.resourceActionManuallyEdited = false;
          this.permissionSubmitted.set(false);
          this.notification.success(`Created permission "${created.code}".`, 'Permission Created');
        },
        error: (error: unknown) => {
          this.permissionFormError.set(
            extractApiErrorMessage(error, 'Could not create permission.'),
          );
        },
      });
  }

  protected openAssignRoles(user: ApiUser): void {
    this.editingUser.set(user);
    this.modalRoleIds.set([...(user.roleIds ?? [])]);
    this.modalError.set(null);
    const dialog = this.assignRolesDialogEl()?.nativeElement;
    if (dialog && typeof dialog.showModal === 'function' && !dialog.open) {
      dialog.showModal();
    }
  }

  protected closeAssignRoles(): void {
    const dialog = this.assignRolesDialogEl()?.nativeElement;
    if (dialog?.open) {
      dialog.close();
    }
    this.editingUser.set(null);
    this.modalError.set(null);
  }

  protected saveAssignedRoles(): void {
    const target = this.editingUser();
    if (!target || this.savingUserRoles()) {
      return;
    }
    this.savingUserRoles.set(true);
    this.modalError.set(null);

    this.api
      .assignUserRoles(target.id, { roleIds: this.modalRoleIds() })
      .pipe(finalize(() => this.savingUserRoles.set(false)))
      .subscribe({
        next: (updated) => {
          this.users.update((list) => list.map((u) => (u.id === updated.id ? updated : u)));
          this.notification.success(
            `Updated roles for "${updated.username}".`,
            'Roles Updated',
          );
          this.closeAssignRoles();
        },
        error: (error: unknown) => {
          this.modalError.set(extractApiErrorMessage(error, 'Failed to update user roles.'));
        },
      });
  }

  protected roleNamesFor(roleIds: readonly string[] | undefined): string[] {
    if (!roleIds?.length) {
      return [];
    }
    const map = this.roleNameById();
    return roleIds.map((id) => map.get(id) ?? id);
  }

  protected permissionCodesFor(permissionIds: readonly string[] | undefined): string[] {
    if (!permissionIds?.length) {
      return [];
    }
    const map = this.permissionCodeById();
    return permissionIds.map((id) => map.get(id) ?? id);
  }

  protected statusBadgeClass(status: UserStatus): string {
    switch (status) {
      case 'ACTIVE':
        return 'bg-success-container text-on-success-container';
      case 'LOCKED':
        return 'bg-warning-container text-on-warning-container';
      default:
        return 'bg-danger-container text-on-danger-container';
    }
  }

  private focusFirstInvalidUserField(): void {
    if (this.createUserForm.controls.username.invalid) {
      this.regUsernameEl()?.nativeElement.focus();
      return;
    }
    if (this.createUserForm.controls.email.invalid) {
      this.regEmailEl()?.nativeElement.focus();
      return;
    }
    if (this.createUserForm.controls.password.invalid) {
      this.regPasswordEl()?.nativeElement.focus();
    }
  }
}
