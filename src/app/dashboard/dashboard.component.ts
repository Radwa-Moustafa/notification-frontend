// src/app/dashboard/dashboard.component.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../shared/header/header.component';
import { AuthService } from '../auth/auth.service';
import { SignalRService } from '../core/services/signalr.service';
import { HubConnectionState } from '@microsoft/signalr';
import { NotificationService } from '../core/services/notification.service';
import { NotificationModel } from '../core/models/notification.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, HeaderComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  recentNotifications: NotificationModel[] = [];
  connectionStatus: string = 'Connecting...';

  constructor(
    private authService: AuthService,
    private signalRService: SignalRService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    // طلب إذن المتصفح للإشعارات
    this.notificationService.requestNotificationPermission();

    // الاتصال بـ SignalR
    const currentUser = this.authService.currentUserValue;
    if (currentUser?.id) {
      this.signalRService.startConnection(currentUser.id);
      this.checkConnectionStatus();
    }

    // الاستماع للإشعارات الجديدة
    this.notificationService.notifications$.subscribe(notifications => {
      this.recentNotifications = notifications.slice(0, 5); // آخر 5 إشعارات
    });
  }

  ngOnDestroy(): void {
    this.signalRService.stopConnection();
  }
  private checkConnectionStatus(): void {
    setInterval(() => {
      const state = this.signalRService.getConnectionState();
      switch (state) {
        case HubConnectionState.Disconnected: // Disconnected
          this.connectionStatus = 'غير متصل';
          break;
        case HubConnectionState.Connected: // Connected
          this.connectionStatus = 'متصل';
          break;
        case HubConnectionState.Connecting: // Connecting
          this.connectionStatus = 'جاري الاتصال...';
          break;
        case HubConnectionState.Reconnecting: // Reconnecting
          this.connectionStatus = 'إعادة الاتصال...';
          break;
        default:
          this.connectionStatus = 'غير معروف';
      }
    }, 1000);
  }

  getConnectionStatusColor(): string {
    return this.connectionStatus === 'متصل'
      ? 'bg-green-500'
      : this.connectionStatus === 'غير متصل'
      ? 'bg-red-500'
      : 'bg-yellow-500';
  }
}
