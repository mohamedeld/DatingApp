import { Component, inject } from '@angular/core';
import { MemberService } from '../../../core/services/core/services/member-service';
import { map, Observable } from 'rxjs';
import { Member } from '../../../shared/models/member.model';
import { AsyncPipe } from '@angular/common';
import { MemberCard } from '../member-card/member-card';

@Component({
  imports: [AsyncPipe, MemberCard],
  selector: 'app-member-list',
  styleUrl: './member-list.css',
  templateUrl: './member-list.html',
})
export class MemberList {
  private memberService = inject(MemberService);
  protected members$: Observable<Member[]> =
    this.memberService.getMembers().pipe(
      map(response => response?.items)
    );
}
