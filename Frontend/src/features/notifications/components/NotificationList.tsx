import { Link } from "react-router-dom";
import type { AppNotification } from "../notification.types";
import { notificationTypeLabels } from "../notification.types";

type NotificationListProps = {
  notifications: AppNotification[];
  markingId?: string | null;
  resolveHref: (notification: AppNotification) => string | null;
  onMarkRead: (id: string) => void;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(value));
}

export function NotificationList({
  notifications,
  markingId,
  resolveHref,
  onMarkRead
}: NotificationListProps) {
  if (notifications.length === 0) {
    return (
      <section className="empty-state">
        <h2>Không có thông báo</h2>
        <p className="empty-copy">Các cập nhật về khóa học, tin nhắn và ticket sẽ nằm ở đây.</p>
      </section>
    );
  }

  return (
    <div className="notification-list" aria-label="Danh sách thông báo">
      {notifications.map((notification) => {
        const href = resolveHref(notification);

        return (
          <article
            className={[
              "notification-row",
              notification.is_read ? "notification-row--read" : "notification-row--unread"
            ]
              .filter(Boolean)
              .join(" ")}
            key={notification._id}
          >
            <div className="notification-row__marker" aria-hidden="true">
              {notificationTypeLabels[notification.type]?.charAt(0) ?? "T"}
            </div>
            <div>
              <div className="notification-row__top">
                <strong>{notification.title}</strong>
                <time dateTime={notification.created_at}>{formatDate(notification.created_at)}</time>
              </div>
              <p>{notification.body}</p>
              <span>{notificationTypeLabels[notification.type] ?? notification.type}</span>
            </div>
            <div className="notification-row__actions">
              {href ? (
                <Link className="text-button" to={href}>
                  Mở
                </Link>
              ) : null}
              {!notification.is_read ? (
                <button
                  className="text-button"
                  type="button"
                  disabled={markingId === notification._id}
                  onClick={() => onMarkRead(notification._id)}
                >
                  Đã đọc
                </button>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
