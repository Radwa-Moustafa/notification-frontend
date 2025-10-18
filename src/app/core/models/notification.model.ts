export interface NotificationModel {
  id: string;
  title: string;
  content: string;
  // timestamp: Date;
  isRead: boolean;
  type: 'info' | 'warning' | 'error';
  // userId: string;
}
