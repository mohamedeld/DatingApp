import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { ILogin, RegisterCreds, User } from '../../shared/models/auth.model';
import { tap } from 'rxjs';
import { LikesService } from './likes-service';
import { PresenceService } from './presence-service';
import { HubConnectionState } from '@microsoft/signalr';

@Service()
export class AccountService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.baseUrl;
  private readonly likeService = inject(LikesService);
  private presenceService = inject(PresenceService);
  private tokenRefreshInterval?: number;
  currentUser = signal<User | null>(null);

  login(credentials: ILogin) {
    return this.http
      .post<User>(this.apiUrl + 'account/login', credentials, {
        withCredentials: true,
      })
      .pipe(
        tap((user) => {
          if (user) {
            this.setCurrentUser(user);
            this.startTokenRefreshInterval();
          }
        }),
      );
  }
  logout() {
    this.clearSession();
    this.http.post(this.apiUrl + 'account/logout', {}, { withCredentials: true }).subscribe({
      error: () => {
        // The local session is already cleared above.
      }
    });
  }

  clearSession() {
    if (this.tokenRefreshInterval !== undefined) {
      window.clearInterval(this.tokenRefreshInterval);
      this.tokenRefreshInterval = undefined;
    }
    this.presenceService.stopHubConnection();
    localStorage.removeItem('filters');
    localStorage.removeItem('user');
    this.likeService.clearLikeIds();
    this.currentUser.set(null);
  }

  setCurrentUser(user: User) {
    user.roles = this.getRolesFromToken(user);
    this.currentUser.set(user);
    localStorage.setItem('user', JSON.stringify(user));
    this.likeService.getLikeIds();
    if (this.presenceService.hubConnection?.state !== HubConnectionState.Connected) {
      this.presenceService.createHubConnection(user);
    }
  }

  register(creds: RegisterCreds) {
    return this.http
      .post<User>(this.apiUrl + 'account/register', creds, {
        withCredentials: true,
      })
      .pipe(
        tap((user) => {
          if (user) {
            this.setCurrentUser(user);
            this.startTokenRefreshInterval();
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
  refreshToken() {
    return this.http.post<User>(
      this.apiUrl + 'account/refresh-token',
      {},
      { withCredentials: true },
    );
  }
  startTokenRefreshInterval() {
    if (this.tokenRefreshInterval !== undefined) {
      window.clearInterval(this.tokenRefreshInterval);
    }

    this.tokenRefreshInterval = window.setInterval(
      () => {
        this.http
          .post<User>(this.apiUrl + 'account/refresh-token', {}, { withCredentials: true })
          .subscribe({
            next: (user) => {
              this.setCurrentUser(user);
            },
            error: () => {
              this.clearSession();
            },
          });
      },
      6 * 24 * 60 * 60 * 1000,
    );
  }
}
