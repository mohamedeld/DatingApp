import { Component, DOCUMENT, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AccountService } from '../../core/services/account-service';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ToastService } from '../../core/services/core/services/toast-service';
import { themes } from '../theme';
import { BusyService } from '../../core/services/core/services/busy-service';
import { HasRole } from '../../core/directives/has-role';
@Component({
  imports: [FormsModule, RouterLink, RouterLinkActive, HasRole],
  selector: 'app-nav',
  styleUrl: './nav.css',
  templateUrl: './nav.html',
})
export class Nav implements OnInit {
  private accountService = inject(AccountService);
  protected busyService = inject(BusyService);
  private toast = inject(ToastService);
  private document = inject(DOCUMENT);
  private selectedTheme = signal<string>(localStorage.getItem('theme') || 'light');
  protected themes = themes;

  private router = inject(Router);
  creds = {
    email: '',
    password: '',
  };
  ngOnInit(): void {
    this.document.documentElement.setAttribute('data-theme', this.selectedTheme());
  }
  handleSelectTheme(theme: string) {
    this.selectedTheme.set(theme);
    localStorage.setItem('theme', theme);
    this.document.documentElement.setAttribute('data-theme', theme);
  }
  login() {
    this.accountService.login(this.creds).subscribe({
      next: (result) => {
        this.toast.success('Logged in successfully');
        this.router.navigateByUrl('/members');
        this.creds = {
          email: '',
          password: '',
        };
      },
      error: (err) => {
        this.toast.error(err?.error);
      },
    });
  }

  logout() {
    this.accountService.logout();
    this.router.navigateByUrl('/');
  }
}
