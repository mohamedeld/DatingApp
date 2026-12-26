import { inject, Service } from '@angular/core';
import { catchError, EMPTY, tap } from 'rxjs';
import { AccountService } from '../../account-service';

@Service()
export class InitService {
  private accountService = inject(AccountService);
  init() {
    return this.accountService.refreshToken().pipe(
      tap((user) => {
        if (user) {
          this.accountService.setCurrentUser(user);
          this.accountService.startTokenRefreshInterval();
        }
      }),
      catchError(() => {
        this.accountService.clearSession();
        return EMPTY;
      }),
    );
  }
}
