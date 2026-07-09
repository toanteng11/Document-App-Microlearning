import { useQuery } from "@apollo/client/react";
import { GET_UNREAD_NOTIFICATION_COUNT_QUERY } from "../../../graphql/queries/notifications";

export function NotificationBadge() {
  const { data } = useQuery<{ getUnreadNotificationCount: number }>(
    GET_UNREAD_NOTIFICATION_COUNT_QUERY,
    {
      fetchPolicy: "cache-and-network"
    }
  );

  const count = data?.getUnreadNotificationCount ?? 0;

  if (count <= 0) {
    return null;
  }

  return <span className="nav-badge" aria-label={`${count} thông báo chưa đọc`}>{count}</span>;
}
