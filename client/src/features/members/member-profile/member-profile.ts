import { Component, HostListener, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { EditableMember, Member } from '../../../shared/models/member.model';
import { DatePipe } from '@angular/common';
import { MemberService } from '../../../core/services/core/services/member-service';
import { form, FormField } from '@angular/forms/signals';
import { ToastService } from '../../../core/services/core/services/toast-service';
import { AccountService } from '../../../core/services/account-service';

@Component({
  imports: [DatePipe, FormField],
  selector: 'app-member-profile',
  styleUrl: './member-profile.css',
  templateUrl: './member-profile.html',
})
export default class MemberProfile implements OnInit, OnDestroy {
  protected memberService = inject(MemberService);
  protected accountService = inject(AccountService);
  protected toastService = inject(ToastService);
  @HostListener('window:beforeunload', ['$event']) notify($event: BeforeUnloadEvent) {
    if (this.profileForm().dirty()) {
      $event.preventDefault();
    }
  }


  profileModel = signal<EditableMember>({
    city: '',
    country: '',
    displayName: '',
    description: '',
  });

  profileForm = form(this.profileModel);

  ngOnInit(): void {
    this.profileModel.set({
      city: this.memberService.member()?.city ?? '',
      country: this.memberService.member()?.country ?? '',
      displayName: this.memberService.member()?.displayName ?? '',
      description: this.memberService.member()?.description ?? '',
    });
  }

  onSubmit(event: Event) {
    event.preventDefault();

    if (this.profileForm().invalid()) return;

    const credentials = this.profileModel();

    this.memberService.updateMember(credentials).subscribe({
      next: (res) => {
        const currentMember = this.memberService.member();
        const currentUser = this.accountService.currentUser();

        if (currentMember) {
          this.memberService.member.set({
            ...currentMember,
            ...credentials,
          });
        }

        if (currentUser) {
          this.accountService.currentUser.set({
            ...currentUser,
            ...credentials,
          });
        }

        this.toastService.success('Profile updated successfully');

        this.memberService.editMode.set(false);

        this.profileForm().reset(credentials);

      },
      error: (err) => {
        this.toastService.error(`Something went wrong ${err?.error}`);

      }
    })
  }

  ngOnDestroy(): void {
    this.memberService.editMode.set(false);
  }
}
