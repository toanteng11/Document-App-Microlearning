import type { AuthUser } from "../auth/auth.types";
import type { Course, PaginationInfo } from "../catalog/course.types";

export type MessageModerationStatus = "visible" | "hidden" | "flagged";

export type Message = {
  __typename?: "Message";
  _id: string;
  sender: AuthUser;
  receiver: AuthUser;
  course: Course;
  content: string;
  is_read: boolean;
  moderation_status: MessageModerationStatus;
  deleted_at?: string | null;
  sent_at: string;
};

export type Conversation = {
  __typename?: "Conversation";
  partner: AuthUser;
  course: Course;
  last_message: Message;
  unread_count: number;
};

export type MessageListResult = {
  messages: Message[];
  pagination: PaginationInfo;
};

export type ConversationKey = `${string}:${string}`;

export function getConversationKey(conversation: Pick<Conversation, "course" | "partner">) {
  return `${conversation.course._id}:${conversation.partner._id}` as ConversationKey;
}
