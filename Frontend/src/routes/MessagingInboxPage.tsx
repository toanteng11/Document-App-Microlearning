import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { ConversationList } from "../features/messaging/components/ConversationList";
import { MessageComposer } from "../features/messaging/components/MessageComposer";
import { MessageThread } from "../features/messaging/components/MessageThread";
import type {
  Conversation,
  ConversationKey,
  Message,
  MessageListResult
} from "../features/messaging/messaging.types";
import { getConversationKey } from "../features/messaging/messaging.types";
import { useAuth } from "../features/auth/useAuth";
import {
  MARK_MESSAGE_READ_MUTATION,
  SEND_MESSAGE_MUTATION
} from "../graphql/mutations/messages";
import {
  GET_CONVERSATION_QUERY,
  GET_MY_CONVERSATIONS_QUERY
} from "../graphql/queries/messages";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

type MessagingInboxPageProps = {
  roleLabel: "Learner" | "Instructor";
};

function sortMessages(messages: Message[]) {
  return [...messages].sort(
    (left, right) => new Date(left.sent_at).getTime() - new Date(right.sent_at).getTime()
  );
}

function findConversation(conversations: Conversation[], selectedKey: ConversationKey | null) {
  if (!selectedKey) {
    return null;
  }

  return (
    conversations.find((conversation) => getConversationKey(conversation) === selectedKey) ?? null
  );
}

export function MessagingInboxPage({ roleLabel }: MessagingInboxPageProps) {
  const auth = useAuth();
  const [selectedKey, setSelectedKey] = useState<ConversationKey | null>(null);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [markingMessageId, setMarkingMessageId] = useState<string | null>(null);
  const conversationsQuery = useQuery<{ getMyConversations: Conversation[] }>(
    GET_MY_CONVERSATIONS_QUERY
  );
  const conversations = conversationsQuery.data?.getMyConversations ?? [];
  const firstConversationKey = conversations[0] ? getConversationKey(conversations[0]) : null;
  const selectedConversation =
    findConversation(conversations, selectedKey) ??
    findConversation(conversations, firstConversationKey);
  const activeConversationKey = selectedConversation ? getConversationKey(selectedConversation) : null;
  const threadQuery = useQuery<
    { getConversation: MessageListResult },
    { partnerId: string; courseId: string; pagination: { page: number; limit: number } }
  >(GET_CONVERSATION_QUERY, {
    skip: !selectedConversation,
    variables: {
      partnerId: selectedConversation?.partner._id ?? "",
      courseId: selectedConversation?.course._id ?? "",
      pagination: {
        page: 1,
        limit: 50
      }
    }
  });
  const [sendMessage, sendState] = useMutation<
    { sendMessage: Message },
    { receiverId: string; courseId: string; content: string }
  >(SEND_MESSAGE_MUTATION);
  const [markMessageRead] = useMutation<{ markMessageRead: Message }, { messageId: string }>(
    MARK_MESSAGE_READ_MUTATION
  );

  if (conversationsQuery.loading && !conversationsQuery.data) {
    return <LoadingState title="Đang tải hộp thư" />;
  }

  if (conversationsQuery.error && !conversationsQuery.data) {
    const appError = extractAppError(conversationsQuery.error);

    return (
      <ErrorState
        title="Không tải được hộp thư"
        description={appError.message}
        actionLabel="Thử lại"
        onAction={() => void conversationsQuery.refetch()}
      />
    );
  }

  if (!auth.user) {
    return (
      <ErrorState
        title="Không có phiên đăng nhập"
        description="Vui lòng đăng nhập lại để mở hộp thư."
      />
    );
  }

  const messages = sortMessages(threadQuery.data?.getConversation.messages ?? []);

  async function handleSend(content: string) {
    if (!selectedConversation) {
      setComposerError("Vui lòng chọn hội thoại trước khi gửi.");
      return false;
    }

    setComposerError(null);

    try {
      await sendMessage({
        variables: {
          receiverId: selectedConversation.partner._id,
          courseId: selectedConversation.course._id,
          content
        }
      });
      await Promise.all([threadQuery.refetch(), conversationsQuery.refetch()]);
      return true;
    } catch (error) {
      setComposerError(extractAppError(error).message);
      return false;
    }
  }

  async function handleMarkRead(messageId: string) {
    setMarkingMessageId(messageId);

    try {
      await markMessageRead({
        variables: {
          messageId
        }
      });
      await Promise.all([threadQuery.refetch(), conversationsQuery.refetch()]);
    } catch (error) {
      setComposerError(extractAppError(error).message);
    } finally {
      setMarkingMessageId(null);
    }
  }

  return (
    <section className="page-stack">
      <header className="page-heading">
        <p className="eyebrow">{roleLabel} inbox</p>
        <h1>Tin nhắn khóa học</h1>
        <p className="lede">Trao đổi trực tiếp giữa learner và giảng viên trong từng khóa học.</p>
      </header>

      <section className="messaging-shell">
        <aside className="messaging-shell__list">
          <ConversationList
            conversations={conversations}
            selectedKey={activeConversationKey}
            onSelect={(conversation) => setSelectedKey(getConversationKey(conversation))}
          />
        </aside>
        <div className="messaging-shell__thread">
          {threadQuery.error && !threadQuery.data ? (
            <section className="empty-state">
              <h2>Không tải được hội thoại</h2>
              <p className="empty-copy">{extractAppError(threadQuery.error).message}</p>
            </section>
          ) : (
            <>
              {threadQuery.loading && selectedConversation ? (
                <div className="loading-bar" aria-label="Đang tải hội thoại" />
              ) : null}
              <MessageThread
                conversation={selectedConversation}
                currentUserId={auth.user._id}
                messages={messages}
                markingMessageId={markingMessageId}
                onMarkRead={(messageId) => void handleMarkRead(messageId)}
              />
              <MessageComposer
                disabled={!selectedConversation}
                isSubmitting={sendState.loading}
                serverError={composerError}
                onSend={handleSend}
              />
            </>
          )}
        </div>
      </section>
    </section>
  );
}

export function LearnerMessagesPage() {
  return <MessagingInboxPage roleLabel="Learner" />;
}

export function InstructorMessagesPage() {
  return <MessagingInboxPage roleLabel="Instructor" />;
}
