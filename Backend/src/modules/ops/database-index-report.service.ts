import type { Model } from "mongoose";
import { AuditLogModel } from "../../models/AuditLog.model";
import { CourseModel } from "../../models/Course.model";
import { EnrollmentModel } from "../../models/Enrollment.model";
import { LessonModel } from "../../models/Lesson.model";
import { LessonProgressModel } from "../../models/LessonProgress.model";
import { MessageModel } from "../../models/Message.model";
import { NotificationModel } from "../../models/Notification.model";
import { PasswordResetTokenModel } from "../../models/PasswordResetToken.model";
import { PaymentSessionModel } from "../../models/PaymentSession.model";
import { RefreshTokenModel } from "../../models/RefreshToken.model";
import { SectionModel } from "../../models/Section.model";
import { SupportTicketModel } from "../../models/SupportTicket.model";
import { UploadAssetModel } from "../../models/UploadAsset.model";
import { UserModel } from "../../models/User.model";

type IndexReportModel = {
  modelName: string;
  collectionName: string;
  expectedIndexes: Array<{
    keys: Record<string, unknown>;
    options: Record<string, unknown>;
  }>;
};

export type DatabaseIndexReport = {
  generatedAt: string;
  modelCount: number;
  models: IndexReportModel[];
};

const modelsToReport: Model<any>[] = [
  UserModel,
  RefreshTokenModel,
  PasswordResetTokenModel,
  CourseModel,
  SectionModel,
  LessonModel,
  EnrollmentModel,
  PaymentSessionModel,
  LessonProgressModel,
  MessageModel,
  SupportTicketModel,
  NotificationModel,
  AuditLogModel,
  UploadAssetModel
];

export function getExpectedDatabaseIndexReport(now = new Date()): DatabaseIndexReport {
  const models = modelsToReport.map((model) => ({
    modelName: model.modelName,
    collectionName: model.collection.name,
    expectedIndexes: model.schema.indexes().map(([keys, options]) => ({
      keys: keys as Record<string, unknown>,
      options: (options ?? {}) as Record<string, unknown>
    }))
  }));

  return {
    generatedAt: now.toISOString(),
    modelCount: models.length,
    models
  };
}
