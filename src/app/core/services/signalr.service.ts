// src/app/core/services/signalr.service.ts

import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';
import { NotificationModel } from '../models/notification.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SignalRService {
  private hubConnection?: signalR.HubConnection;
  private notificationSubject = new BehaviorSubject<NotificationModel | null>(null);
  public notification$ = this.notificationSubject.asObservable();

  // private hubUrl = 'http://localhost:7000/hub/inapp-notifications';
  private hubUrl = environment.signalRHubUrl;
  constructor() {}

  public startConnection(userId: string): void {
    debugger;
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(this.hubUrl, {
      // Uncomment the line below to pass userId as query parameter
      // As a workaround for skipping authentication for demo purposes
      // .withUrl(`${this.hubUrl}?userId=${userId}`, {
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets
      })
      .withAutomaticReconnect()
      .build();

    this.hubConnection
      .start()
      .then(() => {
        console.log('SignalR Connected!');
        // سجلي الـ user في الـ hub
        this.hubConnection?.invoke('RegisterUser', userId);
        this.registerNotificationListener();
      })
      .catch(err => console.error('Error connecting to SignalR:', err));

    // Handle reconnection
    this.hubConnection.onreconnected(() => {
      console.log('SignalR Reconnected!');
      this.hubConnection?.invoke('RegisterUser', userId);
    });
  }

  private registerNotificationListener(): void {
    debugger;
    // الاسم ده لازم يكون نفس الاسم اللي بتبعتي بيه من الـ backend
    this.hubConnection?.on('ReceiveMessage', (notification: any) => {
      console.log('New notification received:', notification);

      const newNotification: NotificationModel = {
        id: notification.id || Date.now().toString(),
        title: notification.title,
        content: notification.content,
        timestamp: new Date(Date.now()),
        isRead: false,
        type: notification.type || 'info',
        // userId: notification.userId
      };

      this.notificationSubject.next(newNotification);
    });
  }

  public stopConnection(): void {
    this.hubConnection?.stop()
      .then(() => console.log('SignalR Disconnected'))
      .catch(err => console.error('Error disconnecting:', err));
  }

  public getConnectionState(): signalR.HubConnectionState | undefined {
    return this.hubConnection?.state;
  }
}
