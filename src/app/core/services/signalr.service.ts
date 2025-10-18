// src/app/core/services/signalr.service.ts

import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';
import { NotificationModel } from '../models/notification.model';

@Injectable({
  providedIn: 'root'
})
export class SignalRService {
  private hubConnection?: signalR.HubConnection;
  private notificationSubject = new BehaviorSubject<NotificationModel | null>(null);
  public notification$ = this.notificationSubject.asObservable();

  // غيري الـ URL ده للـ SignalR hub بتاعك
  private hubUrl = 'http://localhost:5000/notificationHub';

  constructor() {}

  public startConnection(userId: string): void {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(this.hubUrl, {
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
    // الاسم ده لازم يكون نفس الاسم اللي بتبعتي بيه من الـ backend
    this.hubConnection?.on('ReceiveNotification', (notification: any) => {
      console.log('New notification received:', notification);

      const newNotification: NotificationModel = {
        id: notification.id || Date.now().toString(),
        title: notification.title,
        message: notification.message,
        timestamp: new Date(notification.timestamp || Date.now()),
        isRead: false,
        type: notification.type || 'info',
        userId: notification.userId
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
