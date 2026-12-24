import { Component, computed, inject, resource, signal } from '@angular/core';
import { MessageService } from '../../../core/services/message-service';
import { MemberService } from '../../../core/services/core/services/member-service';
import { Message } from '../../../shared/models/message.model';
import { firstValueFrom } from 'rxjs';

@Component({
  imports: [],
  selector: 'app-member-messages',
  styleUrl: './member-messages.css',
  templateUrl: './member-messages.html',
})
export default class MemberMessages {
  private messageService = inject(MessageService);
  private memberService = inject(MemberService);

  private memberId = computed(() => this.memberService.member()?.id);

  protected messageResource = resource({
    params: () => {
      const memberId = this.memberId();

      return memberId ? { memberId } : undefined;
    },
    loader: ({ params }) => firstValueFrom(this.messageService.getMessageThread(params.memberId)),
  });
}
