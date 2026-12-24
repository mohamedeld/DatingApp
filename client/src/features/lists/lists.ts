import { Component, computed, inject, resource, signal } from '@angular/core';

import { firstValueFrom } from 'rxjs';

import { PaginatedResult } from '../../shared/models/pagination.model';
import { Member } from '../../shared/models/member.model';
import { LikesService } from '../../core/services/likes-service';
import { Paginator } from '../../shared/paginator/paginator';
import { MemberCard } from '../members/member-card/member-card';

@Component({
  imports: [Paginator, MemberCard],
  selector: 'app-lists',
  styleUrl: './lists.css',
  templateUrl: './lists.html',
})
export default class Lists {
  private likesService = inject(LikesService);

  protected predicate = signal('liked');
  protected pageNumber = signal(1);
  protected pageSize = signal(5);

  protected tabs = [
    { label: 'Liked', value: 'liked' },
    { label: 'Liked me', value: 'likedBy' },
    { label: 'Mutual', value: 'mutual' },
  ];

  protected likesResource = resource({
    params: () => ({
      predicate: this.predicate(),
      pageNumber: this.pageNumber(),
      pageSize: this.pageSize(),
    }),

    loader: ({ params }) =>
      firstValueFrom(
        this.likesService.getLikes(params.predicate, params.pageNumber, params.pageSize),
      ),
  });

  protected paginatedResult = computed(() => this.likesResource.value() ?? null);

  setPredicate(predicate: string) {
    if (this.predicate() !== predicate) {
      this.predicate.set(predicate);
      this.pageNumber.set(1);
    }
  }

  onPageChange(event: { pageNumber: number; pageSize: number }) {
    this.pageNumber.set(event.pageNumber);
    this.pageSize.set(event.pageSize);
  }

  onFavoriteChanged() {
    this.likesResource.reload();
  }
}
