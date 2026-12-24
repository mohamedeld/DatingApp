import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { PaginatedResult } from '../../shared/models/pagination.model';
import { Member } from '../../shared/models/member.model';
import { ToastService } from './core/services/toast-service';

@Service()
export class LikesService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.baseUrl;
  private toast = inject(ToastService);
  likeIds = signal<string[]>([]);

  toggleLike(targetMemberId: string, onChanged?: () => void) {
    return this.http.post(`${this.baseUrl}likes/${targetMemberId}`, {}).subscribe({
      next: () => {
        if (this.likeIds().includes(targetMemberId)) {
          this.likeIds.update((ids) => ids.filter((x) => x !== targetMemberId));
        } else {
          this.likeIds.update((ids) => [...ids, targetMemberId]);
        }
        onChanged?.();
      },
      error: (err) => {
        this.toast.error('Failed to toggle favorites');
      },
    });
  }

  getLikes(predicate: string, pageNumber: number, pageSize: number) {
    let params = new HttpParams();

    params = params.append('pageNumber', pageNumber);
    params = params.append('pageSize', pageSize);
    params = params.append('predicate', predicate);

    return this.http.get<PaginatedResult<Member>>(this.baseUrl + 'likes', { params });
  }

  getLikeIds() {
    return this.http.get<string[]>(this.baseUrl + 'likes/list').subscribe({
      next: (ids) => this.likeIds.set(ids),
    });
  }

  clearLikeIds() {
    this.likeIds.set([]);
  }
}
