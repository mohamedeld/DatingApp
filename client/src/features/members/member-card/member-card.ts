import { Component, computed, inject, input, output } from '@angular/core';
import { Member } from '../../../shared/models/member.model';
import { RouterLink } from '@angular/router';
import { AgePipe } from '../../../core/pipes/core/pipes/age-pipe';
import { LikesService } from '../../../core/services/likes-service';
import { PresenceService } from '../../../core/services/presence-service';

@Component({
  imports: [RouterLink, AgePipe],
  selector: 'app-member-card',
  styleUrl: './member-card.css',
  templateUrl: './member-card.html',
})
export class MemberCard {
  member = input.required<Member>();
  favoriteChanged = output<void>();
  private likeService = inject(LikesService);
  private presenceService = inject(PresenceService);
  protected hasLiked = computed(() => this.likeService.likeIds().includes(this.member().id));
  protected isOnline = computed(() =>
    this.presenceService.onlineUsers().includes(this.member().id),
  );
  toggleLike(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.likeService.toggleLike(this.member().id, () => this.favoriteChanged.emit());
  }
}
