import type { Types } from "mongoose";
import type { MessageDocument } from "../../models/Message.model";
import type { PaginationInfo, PaginationInput } from "../courses/course.types";

export type MessagePaginationInput = PaginationInput;

export type MessageListResult<TMessage> = {
  messages: TMessage[];
  pagination: PaginationInfo;
};

export type ConversationView = {
  partner_id: Types.ObjectId;
  course_id: Types.ObjectId;
  last_message: MessageDocument;
  unread_count: number;
};

