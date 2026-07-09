import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { NotificationList } from "../features/notifications/components/NotificationList";
import type {
  AppNotification,
  NotificationListResult
} from "../features/notifications/notification.types";
import { useAuth } from "../features/auth/useAuth";
import {
  MARK_ALL_NOTIFICATIONS_READ_MUTATION,
  MARK_NOTIFICATION_READ_MUTATION
} from "../graphql/mutations/notifications";
import {
  GET_MY_NOTIFICATIONS_QUERY,
  GET_UNREAD_NOTIFICATION_COUNT_QUERY
} from "../graphql/queries/notifications";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

type NotificationFilter = "all" | "unread";

function resolveNotificationHref(notification: AppNotification, roles: string[]) {
  if (notification.ref_type === "message") {
    return roles.includes("instructor") ? "/instructor/messages" : "/learn/messages";
  }

  if (notification.ref_type === "support_ticket") {
    return roles.includes("admin") && notification.ref_id
      ? `/admin/tickets/${notification.ref_id}`
      : "/support/my";
  }

  if (notification.ref_type === "course" || notification.ref_type === "enrollment") {
    return roles.includes("learner") ? "/learn/courses" : "/instructor/courses";
  }

  return null;
}

export function NotificationsPage() {
  const auth = useAuth();
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const notificationsQuery = useQuery<
    { getMyNotifications: NotificationListResult },
    { pagination: { page: number; limit: number } }
  >(GET_MY_NOTIFICATIONS_QUERY, {
    variables: {
      pagination: {
        page: 1,
        limit: 30
      }
    }
  });
  const unreadQuery = useQuery<{ getUnreadNotificationCount: number }>(
    GET_UNREAD_NOTIFICATION_COUNT_QUERY
  );
  const [markNotificationRead] = useMutation<
    { markNotificationRead: AppNotification },
    { id: string }
  >(MARK_NOTIFICATION_READ_MUTATION);
  const [markAllNotificationsRead, markAllState] = useMutation<{
    markAllNotificationsRead: { success: boolean; message?: string | null };
  }>(MARK_ALL_NOTIFICATIONS_READ_MUTATION);

  if (notificationsQuery.loading && !notificationsQuery.data) {
    return <LoadingState title="Đang tải thông báo" />;
  }

  if (notificationsQuery.error && !notificationsQuery.data) {
    const appError = extractAppError(notificationsQuery.error);

    return (
      <ErrorState
        title="Không tải được thông báo"
        description={appError.message}
        actionLabel="Thử lại"
        onAction={() => void notificationsQuery.refetch()}
      />
    );
  }

  const notifications = notificationsQuery.data?.getMyNotifications.notifications ?? [];
  const unreadCount = unreadQuery.data?.getUnreadNotificationCount ?? 0;
  const filteredNotifications =
    filter === "unread"
      ? notifications.filter((notification) => !notification.is_read)
      : notifications;

  async function refetchNotifications() {
    await Promise.all([notificationsQuery.refetch(), unreadQuery.refetch()]);
  }

  async function handleMarkRead(id: string) {
    setMarkingId(id);
    setActionError(null);

    try {
      await markNotificationRead({
        variables: {
          id
        }
      });
      await refetchNotifications();
    } catch (error) {
      setActionError(extractAppError(error).message);
    } finally {
      setMarkingId(null);
    }
  }

  async function handleMarkAllRead() {
    setActionError(null);

    try {
      await markAllNotificationsRead();
      await refetchNotifications();
    } catch (error) {
      setActionError(extractAppError(error).message);
    }
  }

  return (
    <section className="page-stack">
      <header className="page-heading page-heading--with-action">
        <div>
          <p className="eyebrow">Notification center</p>
          <h1>Thông báo</h1>
          <p className="lede">Theo dõi cập nhật khóa học, tin nhắn và ticket hỗ trợ.</p>
        </div>
        <Button
          variant="secondary"
          disabled={unreadCount === 0 || markAllState.loading}
          onClick={() => void handleMarkAllRead()}
        >
          Đánh dấu tất cả đã đọc
        </Button>
      </header>

      <div className="kpi-grid">
        <div>
          <strong>{unreadCount}</strong>
          <span>Chưa đọc</span>
        </div>
        <div>
          <strong>{notifications.length}</strong>
          <span>Tổng thông báo</span>
        </div>
      </div>

      <div className="status-tabs" aria-label="Lọc thông báo">
        <button
          className={["status-tabs__item", filter === "all" ? "is-active" : ""]
            .filter(Boolean)
            .join(" ")}
          type="button"
          onClick={() => setFilter("all")}
        >
          Tất cả
        </button>
        <button
          className={["status-tabs__item", filter === "unread" ? "is-active" : ""]
            .filter(Boolean)
            .join(" ")}
          type="button"
          onClick={() => setFilter("unread")}
        >
          Chưa đọc
        </button>
      </div>

      {actionError ? <p className="inline-alert">{actionError}</p> : null}
      <NotificationList
        notifications={filteredNotifications}
        markingId={markingId}
        resolveHref={(notification) => resolveNotificationHref(notification, auth.user?.roles ?? [])}
        onMarkRead={(id) => void handleMarkRead(id)}
      />
    </section>
  );
}
