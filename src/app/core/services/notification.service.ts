// src/app/core/services/notification.service.ts

import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { NotificationModel } from '../models/notification.model';
import { SignalRService } from './signalr.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<NotificationModel[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();

  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private signalRService: SignalRService) {
    // استمعي للـ notifications الجديدة من SignalR
    this.signalRService.notification$.subscribe(notification => {
      if (notification) {
        this.addNotification(notification);
      }
    });
  }

  private addNotification(notification: NotificationModel): void {
    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = [notification, ...currentNotifications];

    this.notificationsSubject.next(updatedNotifications);
    this.updateUnreadCount();

    // اختياري: اعملي sound أو browser notification
    this.showBrowserNotification(notification);
  }

  public markAsRead(notificationId: string): void {
    const notifications = this.notificationsSubject.value.map(notif =>
      notif.id === notificationId ? { ...notif, isRead: true } : notif
    );

    this.notificationsSubject.next(notifications);
    this.updateUnreadCount();
  }

  public markAllAsRead(): void {
    const notifications = this.notificationsSubject.value.map(notif => ({
      ...notif,
      isRead: true
    }));

    this.notificationsSubject.next(notifications);
    this.updateUnreadCount();
  }

  public clearAll(): void {
    this.notificationsSubject.next([]);
    this.unreadCountSubject.next(0);
  }

  private updateUnreadCount(): void {
    const unreadCount = this.notificationsSubject.value.filter(n => !n.isRead).length;
    this.unreadCountSubject.next(unreadCount);
  }

  private showBrowserNotification(notification: NotificationModel): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.content,
        icon: '/assets/notification-icon.png' // حطي icon لو عايزة
      });
    }
  }

  public requestNotificationPermission(): void {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }
}
