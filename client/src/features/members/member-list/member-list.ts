
import {
  Component,
  computed,
  inject,
  resource,
  signal,
  viewChild,
} from '@angular/core';

import {
  ActivatedRoute,
  Router,
} from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  private modal = viewChild.required(FilterModal);

  protected memberParams = signal(this.getParamsFromUrl());

  protected membersResource = resource({
    params: () => this.memberParams(),

    loader: ({ params }) =>
      firstValueFrom(this.memberService.getMembers(params)),
  });

  // Display selected filters
  protected displayMessage = computed(() => {
    const params = this.memberParams();
    const defaults = new MemberParams();

    const filters: string[] = [];

    if (params.gender) {
      filters.push(
        params.gender === 'male' ? 'Males' : 'Females'
      );
    } else {
      filters.push('Males, Females');
    }

    if (
      params.minAge !== defaults.minAge ||
      params.maxAge !== defaults.maxAge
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

  constructor() {
    // Keep filters synchronized with browser URL changes.
    // This also handles browser Back and Forward navigation.
    this.route.queryParamMap
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.memberParams.set(this.getParamsFromUrl());
      });
  }

  // Read and validate filters from URL
  private getParamsFromUrl(): MemberParams {
    const query = this.route.snapshot.queryParamMap;
    const defaults = new MemberParams();

    const gender = query.get('gender');
    const orderBy = query.get('orderBy');

    const minAge = Number(query.get('minAge'));
    const maxAge = Number(query.get('maxAge'));
    const pageNumber = Number(query.get('pageNumber'));
    const pageSize = Number(query.get('pageSize'));

    const validMinAge =
      query.has('minAge') &&
      Number.isInteger(minAge) &&
      minAge >= 18 &&
      minAge <= 100;

    const validMaxAge =
      query.has('maxAge') &&
      Number.isInteger(maxAge) &&
      maxAge >= 18 &&
      maxAge <= 100;

    const parsedMinAge = validMinAge
      ? minAge
      : defaults.minAge;

    const parsedMaxAge = validMaxAge
      ? maxAge
      : defaults.maxAge;

    return {
      ...defaults,

      gender:
        gender === 'male' || gender === 'female'
          ? gender
          : '',

      minAge:
        parsedMaxAge >= parsedMinAge
          ? parsedMinAge
          : defaults.minAge,

      maxAge:
        parsedMaxAge >= parsedMinAge
          ? parsedMaxAge
          : defaults.maxAge,

      pageNumber:
        query.has('pageNumber') &&
          Number.isInteger(pageNumber) &&
          pageNumber > 0
          ? pageNumber
          : defaults.pageNumber,

      pageSize:
        query.has('pageSize') &&
          Number.isInteger(pageSize) &&
          pageSize > 0
          ? pageSize
          : defaults.pageSize,

      orderBy:
        orderBy === 'created' || orderBy === 'lastActive'
          ? orderBy
          : defaults.orderBy,
    };
  }

  // Update URL whenever filters or pagination change
  private updateParams(params: MemberParams) {
    const defaults = new MemberParams();

    void this.router.navigate([], {
      relativeTo: this.route,

      queryParams: {
        gender: params.gender || null,

        minAge:
          params.minAge !== defaults.minAge
            ? params.minAge
            : null,

        maxAge:
          params.maxAge !== defaults.maxAge
            ? params.maxAge
            : null,

        orderBy:
          params.orderBy !== defaults.orderBy
            ? params.orderBy
            : null,

        pageNumber:
          params.pageNumber !== defaults.pageNumber
            ? params.pageNumber
            : null,

        pageSize:
          params.pageSize !== defaults.pageSize
            ? params.pageSize
            : null,
      },

      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  // Open filter modal with current filters
  openModal() {
    this.modal().open(this.memberParams());
  }

  // Apply selected filters
  onFiltersChanged(params: MemberParams) {
    this.updateParams({
      ...params,
      pageNumber: 1,
    });
  }

  // Pagination
  onPageChange(event: {
    pageNumber: number;
    pageSize: number;
  }) {
    this.updateParams({
      ...this.memberParams(),
      pageNumber: event.pageNumber,
      pageSize: event.pageSize,
    });
  }

  // Reset all filters
  resetFilters() {
    this.updateParams(new MemberParams());
  }
}
