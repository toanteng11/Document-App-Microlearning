import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AuditLogModel } from "../../src/models/AuditLog.model";
import { CourseModel } from "../../src/models/Course.model";
import { EnrollmentModel } from "../../src/models/Enrollment.model";
import { LessonModel } from "../../src/models/Lesson.model";
import { LessonProgressModel } from "../../src/models/LessonProgress.model";
import { MessageModel } from "../../src/models/Message.model";
import { NotificationModel } from "../../src/models/Notification.model";
import { PaymentSessionModel } from "../../src/models/PaymentSession.model";
import { SectionModel } from "../../src/models/Section.model";
import { SupportTicketModel } from "../../src/models/SupportTicket.model";
import { UploadAssetModel } from "../../src/models/UploadAsset.model";
import { UserModel } from "../../src/models/User.model";
import { seedSprint8Uat } from "../../src/db/seeds/seed-sprint8-uat";
import {
  clearMemoryDatabase,
  startMemoryDatabase,
  stopMemoryDatabase
} from "../helpers/mongo-memory";

describe("Sprint 8 UAT seed", () => {
  beforeAll(async () => {
    await startMemoryDatabase();
  });

  beforeEach(async () => {
    await clearMemoryDatabase();
  });

  afterAll(async () => {
    await stopMemoryDatabase();
  });

  it("creates an idempotent release UAT dataset without duplicate records", async () => {
    const now = new Date("2026-07-02T00:00:00.000Z");

    const firstRun = await seedSprint8Uat({ now });
    const secondRun = await seedSprint8Uat({ now });

    expect(secondRun).toMatchObject({
      users: firstRun.users,
      courses: firstRun.courses,
      enrollmentId: firstRun.enrollmentId,
      counts: {
        users: 4,
        courses: 3,
        sections: 3,
        lessons: 5
      }
    });
    expect(await UserModel.countDocuments({ email: /sprint8@example\.test$/ })).toBe(4);
    expect(await CourseModel.countDocuments({ tags: "sprint-8" })).toBe(3);
    expect(await SectionModel.countDocuments()).toBe(3);
    expect(await LessonModel.countDocuments()).toBe(5);
    expect(await EnrollmentModel.countDocuments()).toBe(1);
    expect(await LessonProgressModel.countDocuments()).toBe(1);
    expect(await PaymentSessionModel.countDocuments()).toBe(1);
    expect(await MessageModel.countDocuments()).toBe(1);
    expect(await SupportTicketModel.countDocuments()).toBe(1);
    expect(await NotificationModel.countDocuments()).toBe(2);
    expect(await UploadAssetModel.countDocuments()).toBe(1);
    expect(await AuditLogModel.countDocuments({ target_id: "sprint-8-uat" })).toBe(1);

    const lockedLearner = await UserModel.findOne({ email: firstRun.users.lockedLearner });
    const freeCourse = await CourseModel.findById(firstRun.courses.free);
    const paidCourse = await CourseModel.findById(firstRun.courses.paid);
    const pendingPaymentSession = await PaymentSessionModel.findById(
      firstRun.pendingPaymentSessionId
    );

    expect(lockedLearner?.is_active).toBe(false);
    expect(freeCourse?.status).toBe("published");
    expect(freeCourse?.price).toBe(0);
    expect(freeCourse?.total_lessons).toBe(3);
    expect(freeCourse?.enrollment_count).toBe(1);
    expect(paidCourse?.price).toBe(199000);
    expect(pendingPaymentSession?.status).toBe("pending");
    expect(pendingPaymentSession?.enrollment_id).toBeNull();
  });
});
