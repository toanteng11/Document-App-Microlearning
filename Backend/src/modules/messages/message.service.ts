import { Types } from "mongoose";
import { CourseModel, type CourseDocument } from "../../models/Course.model";
import { MessageModel, type MessageDocument } from "../../models/Message.model";
import { UserModel, type UserDocument } from "../../models/User.model";
import type { GraphQLContext, AuthenticatedContextUser } from "../../graphql/context";
import { AuthorizationError, NotFoundError } from "../../shared/errors";
import { requireAnyRole, requireAuth, requireCsrf } from "../auth/auth.guards";
import { hasActiveOrCompletedEnrollment } from "../enrollments/enrollment.service";
import { notificationService } from "../../services/notification.service";
import type { ConversationView, MessageListResult, MessagePaginationInput } from "./message.types";
import {
  normalizeMessageContent,
  normalizeMessageObjectId,
  normalizeMessagePagination
} from "./message.validation";

type NormalizedPagination = ReturnType<typeof normalizeMessagePagination>;

function toPaginationInfo(total: number, pagination: NormalizedPagination) {
  const totalPages = Math.ceil(total / pagination.limit);

  return {
    total,
    page: pagination.page,
    limit: pagination.limit,
    totalPages,
    hasNextPage: pagination.page < totalPages,
    hasPrevPage: pagination.page > 1
  };
}

function toObjectId(value: string): Types.ObjectId {
  return new Types.ObjectId(value);
}

function objectIdEquals(left: unknown, right: unknown): boolean {
  return String(left) === String(right);
}

async function findCourseOrThrow(courseId: string): Promise<CourseDocument> {
  const normalizedCourseId = normalizeMessageObjectId(courseId, "courseId");
  const course = (await CourseModel.findById(normalizedCourseId)) as CourseDocument | null;

  if (!course) {
    throw new NotFoundError("Khoa hoc khong ton tai");
  }

  return course;
}

async function findUserOrThrow(userId: string, field: string): Promise<UserDocument> {
  const normalizedUserId = normalizeMessageObjectId(userId, field);
  const user = (await UserModel.findById(normalizedUserId)) as UserDocument | null;

  if (!user || !user.is_active) {
    throw new NotFoundError("Nguoi dung khong ton tai");
  }

  return user;
}

async function canLearnerMessageInstructor(input: {
  actor: AuthenticatedContextUser;
  partner: UserDocument;
  course: CourseDocument;
}): Promise<boolean> {
  if (!input.actor.roles.includes("learner")) {
    return false;
  }

  if (!input.partner.roles.includes("instructor")) {
    return false;
  }

  if (!objectIdEquals(input.course.instructor_id, input.partner._id)) {
    return false;
  }

  return hasActiveOrCompletedEnrollment(input.actor._id, toObjectId(String(input.course._id)));
}

async function canInstructorMessageLearner(input: {
  actor: AuthenticatedContextUser;
  partner: UserDocument;
  course: CourseDocument;
}): Promise<boolean> {
  if (!input.actor.roles.includes("instructor")) {
    return false;
  }

  if (!input.partner.roles.includes("learner")) {
    return false;
  }

  if (!objectIdEquals(input.course.instructor_id, input.actor._id)) {
    return false;
  }

  return hasActiveOrCompletedEnrollment(String(input.partner._id), toObjectId(String(input.course._id)));
}

async function assertCanMessage(input: {
  actor: AuthenticatedContextUser;
  partner: UserDocument;
  course: CourseDocument;
}): Promise<void> {
  if (objectIdEquals(input.actor._id, input.partner._id)) {
    throw new AuthorizationError("Khong the tu nhan tin cho chinh minh");
  }

  const [learnerAllowed, instructorAllowed] = await Promise.all([
    canLearnerMessageInstructor(input),
    canInstructorMessageLearner(input)
  ]);

  if (!learnerAllowed && !instructorAllowed) {
    throw new AuthorizationError("Ban khong co quyen nhan tin trong khoa hoc nay");
  }
}

export async function sendMessage(
  receiverId: string,
  courseId: string,
  content: string,
  context: GraphQLContext
): Promise<MessageDocument> {
  const actor = requireAuth(context);
  requireAnyRole(actor, ["learner", "instructor"]);
  requireCsrf(context);

  const normalizedContent = normalizeMessageContent(content);
  const [receiver, course] = await Promise.all([
    findUserOrThrow(receiverId, "receiverId"),
    findCourseOrThrow(courseId)
  ]);
  await assertCanMessage({
    actor,
    partner: receiver,
    course
  });

  const message = (await MessageModel.create({
    sender_id: toObjectId(actor._id),
    receiver_id: receiver._id,
    course_id: course._id,
    content: normalizedContent,
    is_read: false,
    moderation_status: "visible",
    deleted_at: null,
    sent_at: context.now
  })) as MessageDocument;

  await notificationService.create({
    userId: String(receiver._id),
    type: "message",
    title: "Tin nhan moi",
    body: normalizedContent,
    refId: String(message._id),
    refType: "message"
  });

  return message;
}

export async function getConversation(
  partnerId: string,
  courseId: string,
  paginationInput: MessagePaginationInput | null | undefined,
  context: GraphQLContext
): Promise<MessageListResult<MessageDocument>> {
  const actor = requireAuth(context);
  requireAnyRole(actor, ["learner", "instructor"]);

  const [partner, course] = await Promise.all([
    findUserOrThrow(partnerId, "partnerId"),
    findCourseOrThrow(courseId)
  ]);
  await assertCanMessage({
    actor,
    partner,
    course
  });

  const pagination = normalizeMessagePagination(paginationInput);
  const actorObjectId = toObjectId(actor._id);
  const partnerObjectId = toObjectId(String(partner._id));
  const query = {
    course_id: course._id,
    deleted_at: null,
    $or: [
      {
        sender_id: actorObjectId,
        receiver_id: partnerObjectId
      },
      {
        sender_id: partnerObjectId,
        receiver_id: actorObjectId
      }
    ]
  };
  const [messages, total] = await Promise.all([
    MessageModel.find(query)
      .sort({ sent_at: 1, _id: 1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    MessageModel.countDocuments(query)
  ]);

  return {
    messages: messages as MessageDocument[],
    pagination: toPaginationInfo(total, pagination)
  };
}

export async function getMyConversations(context: GraphQLContext): Promise<ConversationView[]> {
  const actor = requireAuth(context);
  requireAnyRole(actor, ["learner", "instructor"]);

  const actorObjectId = toObjectId(actor._id);
  const messages = (await MessageModel.find({
    deleted_at: null,
    $or: [
      {
        sender_id: actorObjectId
      },
      {
        receiver_id: actorObjectId
      }
    ]
  }).sort({ sent_at: -1, _id: -1 })) as MessageDocument[];

  const conversations = new Map<string, ConversationView>();

  for (const message of messages) {
    const partnerId = objectIdEquals(message.sender_id, actorObjectId)
      ? message.receiver_id
      : message.sender_id;
    const key = `${String(message.course_id)}:${String(partnerId)}`;
    const existing = conversations.get(key);

    if (!existing) {
      conversations.set(key, {
        partner_id: partnerId,
        course_id: message.course_id,
        last_message: message,
        unread_count: 0
      });
    }

    if (objectIdEquals(message.receiver_id, actorObjectId) && !message.is_read) {
      const conversation = conversations.get(key);

      if (conversation) {
        conversation.unread_count += 1;
      }
    }
  }

  return [...conversations.values()];
}

export async function markMessageRead(
  messageId: string,
  context: GraphQLContext
): Promise<MessageDocument> {
  const actor = requireAuth(context);
  requireAnyRole(actor, ["learner", "instructor"]);
  requireCsrf(context);

  const normalizedMessageId = normalizeMessageObjectId(messageId, "messageId");
  const message = (await MessageModel.findById(normalizedMessageId)) as MessageDocument | null;

  if (!message) {
    throw new NotFoundError("Message khong ton tai");
  }

  if (!objectIdEquals(message.receiver_id, actor._id)) {
    throw new AuthorizationError("Chi nguoi nhan moi co the danh dau message da doc");
  }

  if (!message.is_read) {
    message.is_read = true;
    await message.save();
  }

  return message;
}

export async function getUnreadMessageCount(context: GraphQLContext): Promise<number> {
  const actor = requireAuth(context);
  requireAnyRole(actor, ["learner", "instructor"]);

  return MessageModel.countDocuments({
    receiver_id: toObjectId(actor._id),
    is_read: false,
    deleted_at: null
  });
}

