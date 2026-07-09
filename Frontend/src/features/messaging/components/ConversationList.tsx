import type { Conversation, ConversationKey } from "../messaging.types";
import { getConversationKey } from "../messaging.types";

type ConversationListProps = {
  conversations: Conversation[];
  selectedKey?: ConversationKey | null;
  onSelect: (conversation: Conversation) => void;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(value));
}

export function ConversationList({ conversations, selectedKey, onSelect }: ConversationListProps) {
  if (conversations.length === 0) {
    return (
      <section className="empty-state">
        <h2>Chưa có hội thoại</h2>
        <p className="empty-copy">Hội thoại sẽ xuất hiện khi learner và giảng viên nhắn tin trong khóa học.</p>
      </section>
    );
  }

  return (
    <div className="conversation-list" aria-label="Danh sách hội thoại">
      {conversations.map((conversation) => {
        const key = getConversationKey(conversation);
        const isActive = key === selectedKey;

        return (
          <button
            className={["conversation-card", isActive ? "is-active" : ""].filter(Boolean).join(" ")}
            key={key}
            type="button"
            onClick={() => onSelect(conversation)}
          >
            <span className="conversation-card__top">
              <strong>{conversation.partner.full_name}</strong>
              {conversation.unread_count > 0 ? (
                <span className="inline-count">{conversation.unread_count}</span>
              ) : null}
            </span>
            <span>{conversation.course.title}</span>
            <small>{conversation.last_message.content}</small>
            <time dateTime={conversation.last_message.sent_at}>
              {formatDate(conversation.last_message.sent_at)}
            </time>
          </button>
        );
      })}
    </div>
  );
}
