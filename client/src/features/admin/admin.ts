import { Component, inject, signal } from '@angular/core';
import { AccountService } from '../../core/services/account-service';
import { UserManagment } from './user-managment/user-managment';
import { PhotoManagment } from './photo-managment/photo-managment';

@Component({
  imports: [UserManagment, PhotoManagment],
  selector: 'app-admin',
  styleUrl: './admin.css',
  templateUrl: './admin.html',
})
export default class Admin {
  private accountService = inject(AccountService);

  activeTab = signal('photos');
  tabs = [
    { label: 'Photo moderation', value: 'photos' },
    { label: 'User management', value: 'roles' },
  ];

  setTab(tab: string) {
    this.activeTab.set(tab);
  }
}
