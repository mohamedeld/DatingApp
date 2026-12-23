import { Component, inject, input, OnInit, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Member } from '../../../shared/models/member.model';
import { AgePipe } from '../../../core/pipes/core/pipes/age-pipe';

@Component({
  imports: [RouterOutlet, RouterLinkActive, RouterLink, AgePipe],
  selector: 'app-member-detailed',
  styleUrl: './member-detailed.css',
  templateUrl: './member-detailed.html',
})
export default class MemberDetailed implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  id = input<string>()
  protected member = signal<Member | undefined>(undefined)
  protected title = signal<string | undefined>('Profile');


  ngOnInit(): void {
    this.route.data.subscribe({
      next: data => this.member.set(data['member']),
    })
    this.title.set(this.route.firstChild?.snapshot?.title)

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe({
      next: () => {
        this.title.set(this.route.firstChild?.snapshot?.title)
      }
    })
  }
}
