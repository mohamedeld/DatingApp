import { Component, inject, signal } from '@angular/core';
import { AccountService } from '../../core/services/account-service';
import { Register } from '../account/register/register';

@Component({
  imports: [Register],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export default class Home {
  protected registerMode = signal(false);
  protected accountService = inject(AccountService);

  showRegister(value: boolean) {
    this.registerMode.set(value);
  }
}
