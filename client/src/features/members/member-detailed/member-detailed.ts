import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter } from 'rxjs';
import { Member } from '../../../shared/models/member.model';
import { AgePipe } from '../../../core/pipes/core/pipes/age-pipe';
import { AccountService } from '../../../core/services/account-service';
import { PresenceService } from '../../../core/services/presence-service';
import { LikesService } from '../../../core/services/likes-service';
import { MemberService } from '../../../core/services/core/services/member-service';

@Component({
  imports: [RouterOutlet, RouterLinkActive, RouterLink, AgePipe],
  selector: 'app-member-detailed',
  styleUrl: './member-detailed.css',
  templateUrl: './member-detailed.html',
})
export default class MemberDetailed implements OnInit {
  private route = inject(ActivatedRoute);
  private accountService = inject(AccountService);
  private likesService = inject(LikesService);
  private memberService = inject(MemberService);
  protected presenceService = inject(PresenceService);
  private router = inject(Router);
  protected id = input<string>();
  protected title = signal<string | undefined>('Profile');
  protected isCurrentUser = computed(() => {
    return this.accountService.currentUser()?.id === this.id();
  });
  protected hasLiked = computed(() => this.likesService.likeIds().includes(this.id()!));

  ngOnInit(): void {
    this.title.set(this.route.firstChild?.snapshot?.title);

    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe({
      next: () => {
        this.title.set(this.route.firstChild?.snapshot?.title);
      },
    });
  }
}
