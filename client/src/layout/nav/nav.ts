import { Component, inject, signal } from '@angular/core';
import { FormsModule } from "@angular/forms"
import { AccountService } from '../../core/services/account-service';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ToastService } from '../../core/services/core/services/toast-service';
@Component({
  imports: [FormsModule, RouterLink, RouterLinkActive],
  selector: 'app-nav',
  styleUrl: './nav.css',
  templateUrl: './nav.html',
})
export class Nav {
  private accountService = inject(AccountService);
  private toast = inject(ToastService);

  private router = inject(Router);
  creds = {
    email: '',
    password: ''
  }

  login() {
    this.accountService.login(this.creds).subscribe({
      next: (result) => {
        this.toast.success("Logged in successfully")
        this.router.navigateByUrl("/members")
        this.creds = {
          email: '',
          password: ''
        }
      },
      error: (err) => {
        this.toast.error(err?.error)
      }
    })
  }

  logout() {
    this.accountService.logout()
    this.router.navigateByUrl("/")
  }
}
