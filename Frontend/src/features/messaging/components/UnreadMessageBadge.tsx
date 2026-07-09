import { useQuery } from "@apollo/client/react";
import { GET_UNREAD_MESSAGE_COUNT_QUERY } from "../../../graphql/queries/messages";

export function UnreadMessageBadge() {
  const { data } = useQuery<{ getUnreadMessageCount: number }>(GET_UNREAD_MESSAGE_COUNT_QUERY, {
    fetchPolicy: "cache-and-network"
  });

  const count = data?.getUnreadMessageCount ?? 0;

  if (count <= 0) {
    return null;
  }

  return <span className="nav-badge" aria-label={`${count} tin nhắn chưa đọc`}>{count}</span>;
}
