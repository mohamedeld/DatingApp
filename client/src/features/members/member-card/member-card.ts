import { Component, input } from '@angular/core';
import { Member } from '../../../shared/models/member.model';
import { RouterLink } from '@angular/router';
import { AgePipe } from '../../../core/pipes/core/pipes/age-pipe';

@Component({
  imports: [RouterLink, AgePipe],
  selector: 'app-member-card',
  styleUrl: './member-card.css',
  templateUrl: './member-card.html',
})
export class MemberCard {
  member = input.required<Member>();

}
