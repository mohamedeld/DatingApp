import { Component, computed, inject, resource, signal } from '@angular/core';
import { MessageService } from '../../core/services/message-service';
import { firstValueFrom } from 'rxjs';
import { Paginator } from '../../shared/paginator/paginator';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ToastService } from '../../core/services/core/services/toast-service';

@Component({
  imports: [Paginator, RouterLink, DatePipe],
  selector: 'app-messages',
  styleUrl: './messages.css',
  templateUrl: './messages.html',
})
export default class Messages {
  private messageService = inject(MessageService);
  private toast = inject(ToastService);
  protected container = signal('Ibox');
  protected pageNumber = signal(1);
  protected pageSize = signal(5);

  tabs = [
    { label: 'Inbox', value: 'Inbox' },
    { label: 'Outbox', value: 'Outbox' },
  ];
  protected isInbox = computed(() => this.container() === 'Inbox');
  setContainer(container: string) {
    if (this.container() !== container) {
      this.container.set(container);
      this.pageNumber.set(1);
    }
  }
  protected messageResource = resource({
    params: () => ({
      container: this.container(),
      pageNumber: this.pageNumber(),
      pageSize: this.pageSize(),
    }),
    loader: ({ params }) =>
      firstValueFrom(
        this.messageService.getMessages(params.container, params.pageNumber, params.pageSize),
      ),
  });

  protected paginatedMessages = computed(() => this.messageResource.value() ?? null);

  onPageChange(event: { pageNumber: number; pageSize: number }) {
    this.pageNumber.set(event.pageNumber);
    this.pageSize.set(event.pageSize);
  }
  confirmDelete(event: Event, id: string) {
    event.stopPropagation();
    this.messageService.deleteMessage(id).subscribe({
      next: () => {
        this.messageResource.update((prev) => {
          if (!prev) return prev;

          return {
            ...prev,
            items: prev.items.filter((message) => message.id !== id),
            totalCount: prev.metadata.totalCount - 1,
          };
        });

        this.toast.success('Message deleted successfully');
      },
      error: () => {
        this.toast.error('Failed to delete message');
      },
    });
  }
}
