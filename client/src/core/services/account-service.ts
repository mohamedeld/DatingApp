import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { ILogin, RegisterCreds, User } from '../../shared/models/auth.model';
import { tap } from 'rxjs';
import { LikesService } from './likes-service';

@Service()
export class AccountService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.baseUrl;
  private readonly likeService = inject(LikesService);
  currentUser = signal<User | null>(null);

  login(credentials: ILogin) {
    return this.http.post<User>(this.apiUrl + 'account/login', credentials).pipe(
      tap((user) => {
        if (user) {
          this.setCurrentUser(user);
        }
      }),
    );
  }
  logout() {
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.likeService.clearLikeIds();
  }

  setCurrentUser(user: User) {
    user.roles = this.getRolesFromToken(user);
    this.currentUser.set(user);
    localStorage.setItem('user', JSON.stringify(user));
    this.likeService.getLikeIds();
  }

  register(creds: RegisterCreds) {
    return this.http.post<User>(this.apiUrl + 'account/register', creds).pipe(
      tap((user) => {
        if (user) {
          this.setCurrentUser(user);
        }
      }),
    );
  }
  private getRolesFromToken(user: User): string[] {
    const payload = user?.token?.split('.')[1];
    const decoded = atob(payload);
    const jsonPayload = JSON.parse(decoded);

    return Array.isArray(jsonPayload?.role) ? jsonPayload?.role : [jsonPayload?.role];
  }
}
