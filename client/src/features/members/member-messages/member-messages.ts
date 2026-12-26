import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  resource,
  viewChild,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { MessageService } from '../../../core/services/message-service';
import { MemberService } from '../../../core/services/core/services/member-service';
import { PresenceService } from '../../../core/services/presence-service';

@Component({
  imports: [FormsModule, DatePipe],
  selector: 'app-member-messages',
  styleUrl: './member-messages.css',
  templateUrl: './member-messages.html',
})
export default class MemberMessages {
  protected messageEndRef = viewChild<ElementRef>('messageEndRef');
  private messageService = inject(MessageService);
  private memberService = inject(MemberService);
  protected presenceService = inject(PresenceService);
  protected messageContent = '';
  private memberId = computed(() => this.memberService.member()?.id);

  constructor() {
    afterRenderEffect(() => {
      if (this.messageResource.status() === 'resolved') {
        this.scrollToBottom();
      }
    });
  }

  protected messageResource = resource({
    params: () => {
      const memberId = this.memberId();

      return memberId ? { memberId } : undefined;
    },
    loader: async ({ params }) => {
      const messages = await firstValueFrom(this.messageService.getMessageThread(params.memberId));
      return messages.map((message) => ({
        ...message,
        currentSender: message.senderId !== params.memberId,
      }));
    },
  });
  sendMessage() {
    const recipientId = this.memberService.member()?.id;
    if (!recipientId) return;
    this.messageService.sendMessage(recipientId, this.messageContent).subscribe({
      next: (message) => {
        this.messageResource.update((messages) => [
          ...(messages ?? []),
          {
            ...message,
            currentSender: message.senderId !== recipientId,
            currentUserSender: true,
          },
        ]);
        this.messageContent = '';
      },
    });
  }
  scrollToBottom() {
    if (this.messageEndRef()) {
      this.messageEndRef()?.nativeElement.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
