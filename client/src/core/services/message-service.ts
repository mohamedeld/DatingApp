import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { PaginatedResult } from '../../shared/models/pagination.model';
import { Message } from '../../shared/models/message.model';
import { HubConnection, HubConnectionBuilder, HubConnectionState } from '@microsoft/signalr';
import { AccountService } from './account-service';

@Service()
export class MessageService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.baseUrl;
  private accountService = inject(AccountService);
  private hubUrl = environment.hubUrl;
  private hubConnection?: HubConnection;
  messageThread = signal<Message[]>([]);

  createHubConnection(otherUserId: string) {
    const currentUser = this.accountService.currentUser();
    if (!currentUser) return;
    this.stopHubConnection();
    this.hubConnection = new HubConnectionBuilder()
      .withUrl(this.hubUrl + 'messages?userId=' + otherUserId, {
        accessTokenFactory: () => currentUser?.token,
      })
      .withAutomaticReconnect()
      .build();

    this.hubConnection.on('ReceiveMessageThread', (messages: Message[]) => {
      this.messageThread.set(
        messages.map((message) => ({
          ...message,
          currentUserSender: message.senderId !== currentUser?.id,
        })),
      );
    });
    this.hubConnection.on('NewMessage', (message: Message) => {
      message.currentUserSender = message?.senderId === currentUser?.id;
      this.messageThread.update((messages) =>
        messages.some((existing) => existing.id === message.id)
          ? messages
          : [...messages, message]
      );
    });
    this.hubConnection.start().catch((err) => console.log(err));
  }

  stopHubConnection() {
    if (this.hubConnection?.state === HubConnectionState.Connected) {
      this.hubConnection.stop().catch((err) => console.log(err));
    }
  }

  getMessages(container: string, pageNumber: number, pageSize: number) {
    let params = new HttpParams();

    params = params.append('pageNumber', pageNumber);
    params = params.append('pageSize', pageSize);
    params = params.append('container', container);

    return this.http.get<PaginatedResult<Message>>(this.baseUrl + 'messages', { params });
  }

  getMessageThread(memberId: string) {
    return this.http.get<Message[]>(this.baseUrl + 'messages/thread/' + memberId);
  }
  sendMessage(recipientId: string, content: string) {
    if (!this.hubConnection) return Promise.reject(new Error('Message connection is not available'));

    const send = () =>
      this.hubConnection!.invoke('SendMessage', { recipientId, content });

    if (this.hubConnection.state === HubConnectionState.Connected) {
      return send();
    }

    if (this.hubConnection.state === HubConnectionState.Disconnected) {
      return this.hubConnection.start().then(send);
    }

    return new Promise<void>((resolve, reject) => {
      const connection = this.hubConnection!;
      const interval = window.setInterval(() => {
        if (connection.state === HubConnectionState.Connected) {
          window.clearInterval(interval);
          send().then(resolve).catch(reject);
        } else if (connection.state === HubConnectionState.Disconnected) {
          window.clearInterval(interval);
          reject(new Error('Message connection was disconnected'));
        }
      }, 50);
    });
  }

  deleteMessage(id: string) {
    return this.http.delete(this.baseUrl + 'messages/' + id);
  }
}
