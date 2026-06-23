export type NotificationEvent = {
  userId: string;
  type: string;
  title: string;
  body?: string;
  metadata?: Record<string, unknown>;
};

export interface NotificationService {
  create(event: NotificationEvent): Promise<void>;
}

export class NoopNotificationService implements NotificationService {
  async create(_event: NotificationEvent): Promise<void> {
    return Promise.resolve();
  }
}

export const notificationService: NotificationService = new NoopNotificationService();
