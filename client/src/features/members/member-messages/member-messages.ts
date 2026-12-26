import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  OnInit,
  OnDestroy,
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
export default class MemberMessages implements OnInit, OnDestroy {
  protected messageEndRef = viewChild<ElementRef>('messageEndRef');
  messageService = inject(MessageService);
  private memberService = inject(MemberService);
  id = input<string>('');
  protected presenceService = inject(PresenceService);
  protected messageContent = '';
  private memberId = computed(() => this.memberService.member()?.id);

  constructor() {
    afterRenderEffect(() => {
      if (this.messageService.messageThread().length) {
        this.scrollToBottom();
      }
    });
  }
  ngOnInit(): void {
    const recipientId = this.memberService.member()?.id || this.id();
    if (!recipientId) throw new Error('Cannot connect to hub');
    this.messageService.createHubConnection(recipientId);
  }
  ngOnDestroy(): void {
    this.messageService.stopHubConnection();
  }
  protected messageResource = resource({
    params: () => {
      const memberId = this.memberId();

      return memberId ? { memberId } : undefined;
    },
    loader: async ({ params }) => {
      const messages = await firstValueFrom(this.messageService.getMessageThread(params.memberId));
      const mappedMessages = messages.map((message) => ({
        ...message,
        currentUserSender: message.senderId !== params.memberId,
      }));
      this.messageService.messageThread.set(mappedMessages);
      return mappedMessages;
    },
  });
  sendMessage() {
    const recipientId = this.memberService.member()?.id;
    const content = this.messageContent.trim();
    if (!recipientId || !content) return;
    this.messageService.sendMessage(recipientId, content)?.then(() => {
      this.messageContent = '';
    }).catch((error) => console.log(error));
  }
  scrollToBottom() {
    if (this.messageEndRef()) {
      this.messageEndRef()?.nativeElement.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
