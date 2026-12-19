import { inject, Service } from '@angular/core';
import { AccountService } from '../../account-service';
import { of } from 'rxjs';

@Service()
export class InitService {
    private accountService = inject(AccountService);

    init() {
        const userStr = localStorage.getItem("user");
        if (!userStr) return of(null);
        const user = JSON.parse(userStr);
        this.accountService.setCurrentUser(user);


        return of(null)
    }
}
