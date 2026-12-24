
import { Component, computed, inject, resource, signal, viewChild } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { MemberService } from '../../../core/services/core/services/member-service';
import { MemberParams } from '../../../shared/models/member.model';

import { MemberCard } from '../member-card/member-card';
import { Paginator } from '../../../shared/paginator/paginator';
import { FilterModal } from '../filter-modal/filter-modal';

@Component({
  imports: [MemberCard, Paginator, FilterModal],
  selector: 'app-member-list',
  styleUrl: './member-list.css',
  templateUrl: './member-list.html',
})
export class MemberList {
  private memberService = inject(MemberService);
  private modal = viewChild.required(FilterModal);

  protected memberParams = signal(new MemberParams());

  protected membersResource = resource({
    params: () => this.memberParams(),

    loader: ({ params }) =>
      firstValueFrom(this.memberService.getMembers(params)),
  });

  // Derive the display message from the current filters.
  protected displayMessage = computed(() => {
    const params = this.memberParams();
    const defaultParams = new MemberParams();

    const filters: string[] = [];

    if (params.gender) {
      filters.push(
        params.gender === 'male' ? 'Males' : 'Females'
      );
    } else {
      filters.push('Males, Females');
    }

    if (
      params.minAge !== defaultParams.minAge ||
      params.maxAge !== defaultParams.maxAge
    ) {
      filters.push(`Ages ${params.minAge}-${params.maxAge}`);
    }

    filters.push(
      params.orderBy === 'lastActive'
        ? 'Recently active'
        : 'Newest members'
    );

    return `Selected: ${filters.join(' | ')}`;
  });

  openModal() {
    this.modal().open(this.memberParams());
  }

  onFiltersChanged(params: MemberParams) {
    this.memberParams.set({
      ...params,
      pageNumber: 1,
    });
  }

  onPageChange(event: { pageNumber: number; pageSize: number }) {
    this.memberParams.update(params => ({
      ...params,
      pageNumber: event.pageNumber,
      pageSize: event.pageSize,
    }));
  }

  resetFilters() {
    this.memberParams.set(new MemberParams());
  }
}
