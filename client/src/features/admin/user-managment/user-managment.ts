import {
  Component,
  computed,
  ElementRef,
  inject,
  resource,
  signal,
  viewChild,
} from '@angular/core';
import { AdminService } from '../../../core/services/admin-service';
import { firstValueFrom } from 'rxjs';
import { User } from '../../../shared/models/auth.model';
import { ToastService } from '../../../core/services/core/services/toast-service';

@Component({
  imports: [],
  selector: 'app-user-managment',
  styleUrl: './user-managment.css',
  templateUrl: './user-managment.html',
})
export class UserManagment {
  private adminService = inject(AdminService);
  private toast = inject(ToastService);
  protected rolesModal = viewChild<ElementRef<HTMLDialogElement>>('rolesModal');
  protected availableRoles = ['Member', 'Moderator', 'Admin'];
  protected selectedUser = signal<User | null>(null);

  protected result = resource({
    loader: () => firstValueFrom(this.adminService.getUserWithRoles()),
  });

  protected users = computed(() => this.result.value() ?? []);

  openRolesModal(user: User) {
    this.selectedUser.set({ ...user, roles: [...(user.roles ?? [])] });
    this.rolesModal()?.nativeElement.showModal();
  }

  updateRoles() {
    const user = this.selectedUser();
    if (!user) return;

    this.adminService.updateUserRoles(user.id, user.roles ?? []).subscribe({
      next: (updatedRoles) => {
        this.result.update((prev) => {
          if (!prev) return prev;

          return prev.map((u) =>
            u.id === user.id ? { ...u, roles: updatedRoles } : u
          );
        });

        this.rolesModal()?.nativeElement.close();
        this.selectedUser.set(null);
      },
      error: (error) => {
        this.toast.error('Failed to update role');
      },
    });
  }

  toggleRole(event: Event, role: string) {
    const user = this.selectedUser();
    if (!user) return;

    const isChecked = (event.target as HTMLInputElement).checked;

    this.selectedUser.set({
      ...user,
      roles: isChecked
        ? [...(user.roles ?? []), role]
        : (user.roles ?? []).filter((r) => r !== role),
    });
  }
}
