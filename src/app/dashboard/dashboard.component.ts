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
    debugger;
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
          this.connectionStatus = 'Disconnected';
          break;
        case HubConnectionState.Connected: // Connected
          this.connectionStatus = 'Connected';
          break;
        case HubConnectionState.Connecting: // Connecting
          this.connectionStatus = 'Connecting...';
          break;
        case HubConnectionState.Reconnecting: // Reconnecting
          this.connectionStatus = 'Reconnecting...';
          break;
        default:
          this.connectionStatus = 'Unknown';
      }
    }, 1000);
  }

  getConnectionStatusColor(): string {
    return this.connectionStatus === 'Connected'
      ? 'bg-green-500'
      : this.connectionStatus === 'Disconnected'
      ? 'bg-red-500'
      : 'bg-yellow-500';
  }
}
