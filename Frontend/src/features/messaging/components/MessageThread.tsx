import type { Conversation, Message } from "../messaging.types";

type MessageThreadProps = {
  conversation: Conversation | null;
  currentUserId: string;
  messages: Message[];
  markingMessageId?: string | null;
  onMarkRead: (messageId: string) => void;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(value));
}

export function MessageThread({
  conversation,
  currentUserId,
  messages,
  markingMessageId,
  onMarkRead
}: MessageThreadProps) {
  if (!conversation) {
    return (
      <section className="message-thread message-thread--empty">
        <h2>Chọn một hội thoại</h2>
        <p className="empty-copy">Nội dung trao đổi theo từng khóa học sẽ hiển thị tại đây.</p>
      </section>
    );
  }

  return (
    <section className="message-thread" aria-label="Nội dung hội thoại">
      <header className="message-thread__header">
        <div>
          <p className="eyebrow">Khóa học</p>
          <h2>{conversation.course.title}</h2>
        </div>
        <span>{conversation.partner.full_name}</span>
      </header>

      <div className="message-thread__body">
        {messages.length === 0 ? (
          <section className="empty-state">
            <h3>Chưa có tin nhắn</h3>
            <p className="empty-copy">Gửi tin nhắn đầu tiên trong khóa học này.</p>
          </section>
        ) : (
          messages.map((message) => {
            const isMine = message.sender._id === currentUserId;
            const canMarkRead = !message.is_read && message.receiver._id === currentUserId;

            return (
              <article
                className={["message-bubble", isMine ? "message-bubble--mine" : ""]
                  .filter(Boolean)
                  .join(" ")}
                key={message._id}
              >
                <div>
                  <strong>{message.sender.full_name}</strong>
                  <time dateTime={message.sent_at}>{formatDate(message.sent_at)}</time>
                </div>
                <p>{message.content}</p>
                <footer>
                  <span>{message.is_read ? "Đã đọc" : "Chưa đọc"}</span>
                  {canMarkRead ? (
                    <button
                      className="text-button"
                      type="button"
                      disabled={markingMessageId === message._id}
                      onClick={() => onMarkRead(message._id)}
                    >
                      Đánh dấu đã đọc
                    </button>
                  ) : null}
                </footer>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
