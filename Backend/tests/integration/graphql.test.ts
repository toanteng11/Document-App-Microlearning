import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app/createApp";
import { env } from "../../src/config/env";

describe("GraphQL bootstrap", () => {
  it("serves the serverInfo bootstrap query", async () => {
    const app = await createApp();

    const response = await request(app)
      .post("/graphql")
      .send({
        query: `
          query ServerInfo {
            serverInfo {
              name
              environment
              requestId
              time
              version
              commitSha
              buildTime
            }
          }
        `
      })
      .expect(200);

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.serverInfo.name).toBe("microlearning-api");
    expect(response.body.data.serverInfo.environment).toBe("test");
    expect(response.body.data.serverInfo.requestId).toBeTruthy();
    expect(response.body.data.serverInfo.time).toBeTruthy();
    expect(response.body.data.serverInfo.version).toBeTruthy();
    expect(response.body.data.serverInfo).toHaveProperty("commitSha");
    expect(response.body.data.serverInfo).toHaveProperty("buildTime");
  });

  it("rejects GraphQL queries above the configured depth limit", async () => {
    const previousDepthLimit = env.GRAPHQL_DEPTH_LIMIT;
    env.GRAPHQL_DEPTH_LIMIT = 3;

    try {
      const app = await createApp();
      const response = await request(app)
        .post("/graphql")
        .send({
          query: `
            query TooDeep {
              __schema {
                queryType {
                  fields {
                    type {
                      ofType {
                        name
                      }
                    }
                  }
                }
              }
            }
          `
        })
        .expect(400);

      expect(response.body.errors[0].extensions).toMatchObject({
        code: "QUERY_TOO_COMPLEX",
        statusCode: 400,
        domainCode: "GRAPHQL_DEPTH_LIMIT"
      });
    } finally {
      env.GRAPHQL_DEPTH_LIMIT = previousDepthLimit;
    }
  });

  it("rejects GraphQL queries above the configured complexity limit", async () => {
    const previousComplexityLimit = env.GRAPHQL_COMPLEXITY_LIMIT;
    env.GRAPHQL_COMPLEXITY_LIMIT = 10;

    try {
      const app = await createApp();
      const response = await request(app)
        .post("/graphql")
        .send({
          query: `
            query TooComplex {
              one: serverInfo { name environment requestId time }
              two: serverInfo { name environment requestId time }
              three: serverInfo { name environment requestId time }
            }
          `
        })
        .expect(400);

      expect(response.body.errors[0].extensions).toMatchObject({
        code: "QUERY_TOO_COMPLEX",
        statusCode: 400,
        domainCode: "GRAPHQL_COMPLEXITY_LIMIT"
      });
    } finally {
      env.GRAPHQL_COMPLEXITY_LIMIT = previousComplexityLimit;
    }
  });

  it("exposes the Sprint 1 operation contract without sensitive token/user fields", async () => {
    const app = await createApp();

    const response = await request(app)
      .post("/graphql")
      .send({
        query: `
          query SprintOneContract {
            userType: __type(name: "User") {
              fields {
                name
              }
            }
            refreshTokenType: __type(name: "RefreshToken") {
              name
            }
            passwordResetTokenType: __type(name: "PasswordResetToken") {
              name
            }
            queryType: __schema {
              queryType {
                fields {
                  name
                }
              }
              mutationType {
                fields {
                  name
                }
              }
            }
          }
        `
      })
      .expect(200);

    const userFields = response.body.data.userType.fields.map(
      (field: { name: string }) => field.name
    );
    const queryFields = response.body.data.queryType.queryType.fields.map(
      (field: { name: string }) => field.name
    );
    const mutationFields = response.body.data.queryType.mutationType.fields.map(
      (field: { name: string }) => field.name
    );

    expect(userFields).toEqual(
      expect.arrayContaining([
        "_id",
        "full_name",
        "email",
        "avatar_url",
        "roles",
        "bio",
        "is_active",
        "created_at",
        "updated_at"
      ])
    );
    expect(userFields).not.toContain("password_hash");
    expect(response.body.data.refreshTokenType).toBeNull();
    expect(response.body.data.passwordResetTokenType).toBeNull();
    expect(queryFields).toEqual(expect.arrayContaining(["me", "getMyProfile"]));
    expect(mutationFields).toEqual(
      expect.arrayContaining([
        "register",
        "login",
        "logout",
        "refreshToken",
        "forgotPassword",
        "resetPassword",
        "changePassword",
        "updateMyProfile"
      ])
    );
    expect(mutationFields).not.toContain("requestPasswordReset");
  });

  it("exposes the Sprint 2 Course database/API contract from the BA", async () => {
    const app = await createApp();

    const response = await request(app)
      .post("/graphql")
      .send({
        query: `
          query SprintTwoCourseContract {
            courseType: __type(name: "Course") {
              fields {
                name
              }
            }
            courseListResultType: __type(name: "CourseListResult") {
              fields {
                name
              }
            }
            createCourseInput: __type(name: "CreateCourseInput") {
              inputFields {
                name
              }
            }
            updateCourseInput: __type(name: "UpdateCourseInput") {
              inputFields {
                name
              }
            }
            courseFilterInput: __type(name: "CourseFilterInput") {
              inputFields {
                name
              }
            }
            courseLevelEnum: __type(name: "CourseLevel") {
              enumValues {
                name
              }
            }
            courseStatusEnum: __type(name: "CourseStatus") {
              enumValues {
                name
              }
            }
            courseCategoryEnum: __type(name: "CourseCategory") {
              enumValues {
                name
              }
            }
            priceTypeEnum: __type(name: "PriceType") {
              enumValues {
                name
              }
            }
            schema: __schema {
              queryType {
                fields {
                  name
                  args {
                    name
                    type {
                      kind
                      name
                      ofType {
                        kind
                        name
                      }
                    }
                  }
                }
              }
              mutationType {
                fields {
                  name
                  args {
                    name
                  }
                }
              }
            }
          }
        `
      })
      .expect(200);

    expect(response.body.errors).toBeUndefined();

    const fieldNames = (items: Array<{ name: string }>) => items.map((item) => item.name);
    const courseFields = fieldNames(response.body.data.courseType.fields);
    const courseListFields = fieldNames(response.body.data.courseListResultType.fields);
    const createInputFields = fieldNames(response.body.data.createCourseInput.inputFields);
    const updateInputFields = fieldNames(response.body.data.updateCourseInput.inputFields);
    const filterInputFields = fieldNames(response.body.data.courseFilterInput.inputFields);
    const queryFields = fieldNames(response.body.data.schema.queryType.fields);
    const mutationFields = fieldNames(response.body.data.schema.mutationType.fields);
    const queryArgsByName = Object.fromEntries(
      response.body.data.schema.queryType.fields.map(
        (field: {
          name: string;
          args: Array<{
            name: string;
            type: {
              kind: string;
              name: string | null;
              ofType?: {
                kind: string;
                name: string | null;
              } | null;
            };
          }>;
        }) => [field.name, field.args]
      )
    );
    const mutationArgsByName = Object.fromEntries(
      response.body.data.schema.mutationType.fields.map(
        (field: { name: string; args: Array<{ name: string }> }) => [
          field.name,
          fieldNames(field.args)
        ]
      )
    );
    const enumValueNames = (name: string) => fieldNames(response.body.data[name].enumValues);

    expect(courseFields).toEqual(
      expect.arrayContaining([
        "_id",
        "title",
        "description",
        "thumbnail_url",
        "instructor",
        "price",
        "level",
        "category",
        "tags",
        "status",
        "is_free_preview",
        "total_lessons",
        "total_duration_min",
        "enrollment_count",
        "sections",
        "created_at",
        "updated_at"
      ])
    );
    expect(courseListFields).toEqual(expect.arrayContaining(["courses", "pagination"]));
    expect(createInputFields).toEqual(
      expect.arrayContaining(["title", "description", "level", "category", "price", "tags"])
    );
    expect(updateInputFields).toEqual(
      expect.arrayContaining([
        "title",
        "description",
        "level",
        "category",
        "price",
        "tags",
        "thumbnail_url",
        "is_free_preview"
      ])
    );
    expect(filterInputFields).toEqual(
      expect.arrayContaining(["search", "category", "level", "priceType"])
    );
    expect(enumValueNames("courseLevelEnum")).toEqual(
      expect.arrayContaining(["beginner", "intermediate", "advanced"])
    );
    expect(enumValueNames("courseStatusEnum")).toEqual(
      expect.arrayContaining(["draft", "published", "archived"])
    );
    expect(enumValueNames("courseCategoryEnum")).toEqual(
      expect.arrayContaining([
        "technology",
        "business",
        "design",
        "marketing",
        "data_science",
        "language",
        "personal_development",
        "other"
      ])
    );
    expect(enumValueNames("priceTypeEnum")).toEqual(
      expect.arrayContaining(["free", "paid", "all"])
    );
    expect(queryFields).toEqual(
      expect.arrayContaining([
        "getPublishedCourses",
        "searchCourses",
        "getCourseById",
        "getMyCourses"
      ])
    );
    expect(queryArgsByName.searchCourses).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: "keyword",
          type: {
            kind: "NON_NULL",
            name: null,
            ofType: {
              kind: "SCALAR",
              name: "String"
            }
          }
        })
      ])
    );
    expect(mutationFields).toEqual(
      expect.arrayContaining(["createCourse", "updateCourse", "publishCourse", "archiveCourse"])
    );
    expect(mutationArgsByName.archiveCourse).toEqual(expect.arrayContaining(["id", "reason"]));
  });

  it("exposes the Sprint 3 Section/Lesson content contract from the BA", async () => {
    const app = await createApp();

    const response = await request(app)
      .post("/graphql")
      .send({
        query: `
          query SprintThreeContentContract {
            sectionType: __type(name: "Section") {
              fields {
                name
              }
            }
            lessonType: __type(name: "Lesson") {
              fields {
                name
              }
            }
            lessonContentUnion: __type(name: "LessonContent") {
              kind
              possibleTypes {
                name
              }
            }
            createSectionInput: __type(name: "CreateSectionInput") {
              inputFields {
                name
              }
            }
            updateSectionInput: __type(name: "UpdateSectionInput") {
              inputFields {
                name
              }
            }
            createLessonInput: __type(name: "CreateLessonInput") {
              inputFields {
                name
              }
            }
            updateLessonInput: __type(name: "UpdateLessonInput") {
              inputFields {
                name
              }
            }
            lessonContentInput: __type(name: "LessonContentInput") {
              inputFields {
                name
              }
            }
            lessonTypeEnum: __type(name: "LessonType") {
              enumValues {
                name
              }
            }
            schema: __schema {
              queryType {
                fields {
                  name
                  args {
                    name
                  }
                }
              }
              mutationType {
                fields {
                  name
                  args {
                    name
                  }
                }
              }
            }
          }
        `
      })
      .expect(200);

    expect(response.body.errors).toBeUndefined();

    const fieldNames = (items: Array<{ name: string }>) => items.map((item) => item.name);
    const sectionFields = fieldNames(response.body.data.sectionType.fields);
    const lessonFields = fieldNames(response.body.data.lessonType.fields);
    const contentTypes = fieldNames(response.body.data.lessonContentUnion.possibleTypes);
    const createSectionFields = fieldNames(response.body.data.createSectionInput.inputFields);
    const updateSectionFields = fieldNames(response.body.data.updateSectionInput.inputFields);
    const createLessonFields = fieldNames(response.body.data.createLessonInput.inputFields);
    const updateLessonFields = fieldNames(response.body.data.updateLessonInput.inputFields);
    const lessonContentFields = fieldNames(response.body.data.lessonContentInput.inputFields);
    const lessonTypeValues = fieldNames(response.body.data.lessonTypeEnum.enumValues);
    const queryFields = fieldNames(response.body.data.schema.queryType.fields);
    const mutationFields = fieldNames(response.body.data.schema.mutationType.fields);
    const mutationArgsByName = Object.fromEntries(
      response.body.data.schema.mutationType.fields.map(
        (field: { name: string; args: Array<{ name: string }> }) => [
          field.name,
          fieldNames(field.args)
        ]
      )
    );

    expect(sectionFields).toEqual(
      expect.arrayContaining([
        "_id",
        "course_id",
        "title",
        "description",
        "order",
        "lessons",
        "lesson_count",
        "created_at",
        "updated_at"
      ])
    );
    expect(lessonFields).toEqual(
      expect.arrayContaining([
        "_id",
        "section_id",
        "course_id",
        "title",
        "type",
        "order",
        "is_free_preview",
        "duration_min",
        "content",
        "created_at",
        "updated_at"
      ])
    );
    expect(response.body.data.lessonContentUnion.kind).toBe("UNION");
    expect(contentTypes).toEqual(
      expect.arrayContaining(["VideoContent", "FlashcardContent", "ArticleContent"])
    );
    expect(createSectionFields).toEqual(
      expect.arrayContaining(["course_id", "title", "description"])
    );
    expect(updateSectionFields).toEqual(expect.arrayContaining(["title", "description"]));
    expect(createLessonFields).toEqual(
      expect.arrayContaining([
        "section_id",
        "title",
        "type",
        "is_free_preview",
        "duration_min",
        "content"
      ])
    );
    expect(updateLessonFields).toEqual(
      expect.arrayContaining(["title", "is_free_preview", "duration_min", "content"])
    );
    expect(lessonContentFields).toEqual(
      expect.arrayContaining([
        "video_url",
        "thumbnail_url",
        "duration_seconds",
        "transcript",
        "cards",
        "body",
        "reading_time_min"
      ])
    );
    expect(lessonTypeValues).toEqual(expect.arrayContaining(["video", "flashcard", "article"]));
    expect(queryFields).toEqual(
      expect.arrayContaining([
        "getSectionsByCourse",
        "getLessonsBySection",
        "getLessonById",
        "getFreePreviewLesson"
      ])
    );
    expect(mutationFields).toEqual(
      expect.arrayContaining([
        "createSection",
        "updateSection",
        "reorderSections",
        "deleteSection",
        "createLesson",
        "updateLesson",
        "reorderLessons",
        "deleteLesson"
      ])
    );
    expect(mutationArgsByName.createSection).toEqual(expect.arrayContaining(["input"]));
    expect(mutationArgsByName.reorderSections).toEqual(
      expect.arrayContaining(["courseId", "sectionIds"])
    );
    expect(mutationArgsByName.createLesson).toEqual(expect.arrayContaining(["input"]));
    expect(mutationArgsByName.reorderLessons).toEqual(
      expect.arrayContaining(["sectionId", "lessonIds"])
    );
  });

  it.each(["https://studio.apollographql.com", "https://sandbox.embed.apollographql.com"])(
    "allows Apollo Sandbox origin %s in local/test environments",
    async (origin) => {
      const app = await createApp();

      const response = await request(app)
        .post("/graphql")
        .set("Origin", origin)
        .send({
          query: `
          query ServerInfo {
            serverInfo {
              name
            }
          }
        `
        })
        .expect(200);

      expect(response.headers["access-control-allow-origin"]).toBe(origin);
      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.serverInfo.name).toBe("microlearning-api");
    }
  );

  it("returns a safe error envelope for invalid GraphQL operations", async () => {
    const app = await createApp();

    const response = await request(app)
      .post("/graphql")
      .send({
        query: `
          query InvalidOperation {
            missingField
          }
        `
      })
      .expect(400);

    expect(response.body.data).toBeUndefined();
    expect(response.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      statusCode: 400
    });
    expect(response.body.errors[0].extensions.requestId).toBeTruthy();
  });

  it("exposes the Sprint 4 enrollment, mock payment and progress contract from the BA", async () => {
    const app = await createApp();

    const response = await request(app)
      .post("/graphql")
      .send({
        query: `
          query SprintFourContract {
            enrollmentType: __type(name: "Enrollment") {
              fields {
                name
              }
            }
            enrollmentListResultType: __type(name: "EnrollmentListResult") {
              fields {
                name
              }
            }
            paymentSessionType: __type(name: "PaymentSession") {
              fields {
                name
              }
            }
            lessonProgressItemType: __type(name: "LessonProgressItem") {
              fields {
                name
              }
            }
            courseProgressResultType: __type(name: "CourseProgressResult") {
              fields {
                name
              }
            }
            enrollmentStatusEnum: __type(name: "EnrollmentStatus") {
              enumValues {
                name
              }
            }
            paymentSessionStatusEnum: __type(name: "PaymentSessionStatus") {
              enumValues {
                name
              }
            }
            schema: __schema {
              queryType {
                fields {
                  name
                  args {
                    name
                  }
                }
              }
              mutationType {
                fields {
                  name
                  args {
                    name
                  }
                }
              }
            }
          }
        `
      })
      .expect(200);

    expect(response.body.errors).toBeUndefined();

    const fieldNames = (items: Array<{ name: string }>) => items.map((item) => item.name);
    const enrollmentFields = fieldNames(response.body.data.enrollmentType.fields);
    const enrollmentListFields = fieldNames(response.body.data.enrollmentListResultType.fields);
    const paymentFields = fieldNames(response.body.data.paymentSessionType.fields);
    const progressFields = fieldNames(response.body.data.lessonProgressItemType.fields);
    const courseProgressFields = fieldNames(response.body.data.courseProgressResultType.fields);
    const queryFields = fieldNames(response.body.data.schema.queryType.fields);
    const mutationFields = fieldNames(response.body.data.schema.mutationType.fields);
    const mutationArgsByName = Object.fromEntries(
      response.body.data.schema.mutationType.fields.map(
        (field: { name: string; args: Array<{ name: string }> }) => [
          field.name,
          fieldNames(field.args)
        ]
      )
    );
    const enumValueNames = (name: string) => fieldNames(response.body.data[name].enumValues);

    expect(enrollmentFields).toEqual(
      expect.arrayContaining([
        "_id",
        "course_id",
        "learner_id",
        "learner",
        "course",
        "status",
        "progress_percent",
        "completed_at",
        "enrolled_at",
        "last_accessed_at"
      ])
    );
    expect(enrollmentListFields).toEqual(expect.arrayContaining(["enrollments", "pagination"]));
    expect(paymentFields).toEqual(
      expect.arrayContaining([
        "_id",
        "course_id",
        "learner_id",
        "amount",
        "currency",
        "status",
        "expires_at",
        "paid_at",
        "course",
        "learner",
        "enrollment"
      ])
    );
    expect(progressFields).toEqual(
      expect.arrayContaining([
        "_id",
        "lesson",
        "lesson_id",
        "is_completed",
        "last_position_sec",
        "completed_at",
        "updated_at"
      ])
    );
    expect(courseProgressFields).toEqual(expect.arrayContaining(["enrollment", "sections"]));
    expect(enumValueNames("enrollmentStatusEnum")).toEqual(
      expect.arrayContaining(["active", "completed", "cancelled"])
    );
    expect(enumValueNames("paymentSessionStatusEnum")).toEqual(
      expect.arrayContaining(["pending", "paid", "expired", "cancelled"])
    );
    expect(queryFields).toEqual(
      expect.arrayContaining([
        "getMyEnrollments",
        "getEnrollmentDetail",
        "checkEnrollment",
        "getPaymentSession",
        "getLessonProgress",
        "getCourseProgress"
      ])
    );
    expect(mutationFields).toEqual(
      expect.arrayContaining([
        "enrollCourse",
        "cancelEnrollment",
        "createPaymentSession",
        "confirmPaymentSession",
        "updateVideoPosition",
        "markLessonComplete"
      ])
    );
    expect(mutationArgsByName.enrollCourse).toEqual(expect.arrayContaining(["courseId"]));
    expect(mutationArgsByName.cancelEnrollment).toEqual(expect.arrayContaining(["enrollmentId"]));
    expect(mutationArgsByName.updateVideoPosition).toEqual(
      expect.arrayContaining(["enrollmentId", "lessonId", "positionSec"])
    );
    expect(mutationArgsByName.markLessonComplete).toEqual(
      expect.arrayContaining(["enrollmentId", "lessonId"])
    );
  });

  it("exposes the Sprint 5 messaging, ticket and notification contract from the BA", async () => {
    const app = await createApp();

    const response = await request(app)
      .post("/graphql")
      .send({
        query: `
          query SprintFiveContract {
            messageType: __type(name: "Message") {
              fields {
                name
              }
            }
            conversationType: __type(name: "Conversation") {
              fields {
                name
              }
            }
            supportTicketType: __type(name: "SupportTicket") {
              fields {
                name
              }
            }
            notificationType: __type(name: "Notification") {
              fields {
                name
              }
            }
            messageListResultType: __type(name: "MessageListResult") {
              fields {
                name
              }
            }
            supportTicketListResultType: __type(name: "SupportTicketListResult") {
              fields {
                name
              }
            }
            notificationListResultType: __type(name: "NotificationListResult") {
              fields {
                name
              }
            }
            ticketStatusEnum: __type(name: "TicketStatus") {
              enumValues {
                name
              }
            }
            ticketPriorityEnum: __type(name: "TicketPriority") {
              enumValues {
                name
              }
            }
            ticketCategoryEnum: __type(name: "TicketCategory") {
              enumValues {
                name
              }
            }
            notificationTypeEnum: __type(name: "NotificationType") {
              enumValues {
                name
              }
            }
            messageModerationStatusEnum: __type(name: "MessageModerationStatus") {
              enumValues {
                name
              }
            }
            createSupportTicketInput: __type(name: "CreateSupportTicketInput") {
              inputFields {
                name
              }
            }
            ticketFilterInput: __type(name: "TicketFilterInput") {
              inputFields {
                name
              }
            }
            schema: __schema {
              queryType {
                fields {
                  name
                  args {
                    name
                  }
                }
              }
              mutationType {
                fields {
                  name
                  args {
                    name
                  }
                }
              }
            }
          }
        `
      })
      .expect(200);

    expect(response.body.errors).toBeUndefined();

    const fieldNames = (items: Array<{ name: string }>) => items.map((item) => item.name);
    const messageFields = fieldNames(response.body.data.messageType.fields);
    const conversationFields = fieldNames(response.body.data.conversationType.fields);
    const ticketFields = fieldNames(response.body.data.supportTicketType.fields);
    const notificationFields = fieldNames(response.body.data.notificationType.fields);
    const messageListFields = fieldNames(response.body.data.messageListResultType.fields);
    const ticketListFields = fieldNames(response.body.data.supportTicketListResultType.fields);
    const notificationListFields = fieldNames(
      response.body.data.notificationListResultType.fields
    );
    const createTicketFields = fieldNames(response.body.data.createSupportTicketInput.inputFields);
    const ticketFilterFields = fieldNames(response.body.data.ticketFilterInput.inputFields);
    const queryFields = fieldNames(response.body.data.schema.queryType.fields);
    const mutationFields = fieldNames(response.body.data.schema.mutationType.fields);
    const mutationArgsByName = Object.fromEntries(
      response.body.data.schema.mutationType.fields.map(
        (field: { name: string; args: Array<{ name: string }> }) => [
          field.name,
          fieldNames(field.args)
        ]
      )
    );
    const enumValueNames = (name: string) => fieldNames(response.body.data[name].enumValues);

    expect(messageFields).toEqual(
      expect.arrayContaining([
        "_id",
        "sender",
        "receiver",
        "course",
        "content",
        "is_read",
        "moderation_status",
        "deleted_at",
        "sent_at"
      ])
    );
    expect(conversationFields).toEqual(
      expect.arrayContaining(["partner", "course", "last_message", "unread_count"])
    );
    expect(ticketFields).toEqual(
      expect.arrayContaining([
        "_id",
        "created_by",
        "subject",
        "description",
        "category",
        "status",
        "priority",
        "assigned_to",
        "resolved_at",
        "created_at",
        "updated_at"
      ])
    );
    expect(notificationFields).toEqual(
      expect.arrayContaining([
        "_id",
        "user",
        "type",
        "title",
        "body",
        "ref_id",
        "ref_type",
        "is_read",
        "read_at",
        "created_at"
      ])
    );
    expect(messageListFields).toEqual(expect.arrayContaining(["messages", "pagination"]));
    expect(ticketListFields).toEqual(expect.arrayContaining(["tickets", "pagination"]));
    expect(notificationListFields).toEqual(expect.arrayContaining(["notifications", "pagination"]));
    expect(createTicketFields).toEqual(
      expect.arrayContaining(["subject", "description", "category"])
    );
    expect(ticketFilterFields).toEqual(
      expect.arrayContaining(["status", "priority", "category", "assigned_to"])
    );
    expect(enumValueNames("ticketStatusEnum")).toEqual(
      expect.arrayContaining(["open", "in_progress", "resolved", "closed"])
    );
    expect(enumValueNames("ticketPriorityEnum")).toEqual(
      expect.arrayContaining(["low", "medium", "high", "urgent"])
    );
    expect(enumValueNames("ticketCategoryEnum")).toEqual(
      expect.arrayContaining(["technical", "billing", "content", "account", "other"])
    );
    expect(enumValueNames("notificationTypeEnum")).toEqual(
      expect.arrayContaining(["enrollment", "message", "ticket_update", "course_complete", "system"])
    );
    expect(enumValueNames("messageModerationStatusEnum")).toEqual(
      expect.arrayContaining(["visible", "hidden", "flagged"])
    );
    expect(queryFields).toEqual(
      expect.arrayContaining([
        "getConversation",
        "getMyConversations",
        "getUnreadMessageCount",
        "getMyTickets",
        "getTicketById",
        "getAllTickets",
        "getMyNotifications",
        "getUnreadNotificationCount"
      ])
    );
    expect(mutationFields).toEqual(
      expect.arrayContaining([
        "sendMessage",
        "markMessageRead",
        "createSupportTicket",
        "assignTicket",
        "resolveTicket",
        "closeTicket",
        "markNotificationRead",
        "markAllNotificationsRead"
      ])
    );
    expect(mutationArgsByName.sendMessage).toEqual(
      expect.arrayContaining(["receiverId", "courseId", "content"])
    );
    expect(mutationArgsByName.markMessageRead).toEqual(expect.arrayContaining(["messageId"]));
    expect(mutationArgsByName.createSupportTicket).toEqual(expect.arrayContaining(["input"]));
    expect(mutationArgsByName.assignTicket).toEqual(
      expect.arrayContaining(["ticketId", "assignedTo"])
    );
    expect(mutationArgsByName.resolveTicket).toEqual(expect.arrayContaining(["ticketId"]));
    expect(mutationArgsByName.closeTicket).toEqual(expect.arrayContaining(["ticketId"]));
    expect(mutationArgsByName.markNotificationRead).toEqual(expect.arrayContaining(["id"]));
  });

  it("exposes the Sprint 6 admin management and audit contract from the BA", async () => {
    const app = await createApp();

    const response = await request(app)
      .post("/graphql")
      .send({
        query: `
          query SprintSixContract {
            userListResultType: __type(name: "UserListResult") {
              fields {
                name
              }
            }
            adminUserFilterInput: __type(name: "AdminUserFilterInput") {
              inputFields {
                name
              }
            }
            adminCourseFilterInput: __type(name: "AdminCourseFilterInput") {
              inputFields {
                name
              }
            }
            courseStatsType: __type(name: "CourseStats") {
              fields {
                name
              }
            }
            auditLogType: __type(name: "AuditLog") {
              fields {
                name
              }
            }
            auditLogFilterInput: __type(name: "AuditLogFilterInput") {
              inputFields {
                name
              }
            }
            auditLogListResultType: __type(name: "AuditLogListResult") {
              fields {
                name
              }
            }
            adminDashboardSummaryType: __type(name: "AdminDashboardSummary") {
              fields {
                name
              }
            }
            schema: __schema {
              queryType {
                fields {
                  name
                  args {
                    name
                  }
                }
              }
              mutationType {
                fields {
                  name
                  args {
                    name
                  }
                }
              }
            }
          }
        `
      })
      .expect(200);

    expect(response.body.errors).toBeUndefined();

    const fieldNames = (items: Array<{ name: string }>) => items.map((item) => item.name);
    const userListFields = fieldNames(response.body.data.userListResultType.fields);
    const adminUserFilterFields = fieldNames(response.body.data.adminUserFilterInput.inputFields);
    const adminCourseFilterFields = fieldNames(
      response.body.data.adminCourseFilterInput.inputFields
    );
    const courseStatsFields = fieldNames(response.body.data.courseStatsType.fields);
    const auditLogFields = fieldNames(response.body.data.auditLogType.fields);
    const auditLogFilterFields = fieldNames(response.body.data.auditLogFilterInput.inputFields);
    const auditLogListFields = fieldNames(response.body.data.auditLogListResultType.fields);
    const dashboardFields = fieldNames(response.body.data.adminDashboardSummaryType.fields);
    const queryFields = fieldNames(response.body.data.schema.queryType.fields);
    const mutationFields = fieldNames(response.body.data.schema.mutationType.fields);
    const mutationArgsByName = Object.fromEntries(
      response.body.data.schema.mutationType.fields.map(
        (field: { name: string; args: Array<{ name: string }> }) => [
          field.name,
          fieldNames(field.args)
        ]
      )
    );

    expect(userListFields).toEqual(expect.arrayContaining(["users", "pagination"]));
    expect(adminUserFilterFields).toEqual(
      expect.arrayContaining(["search", "role", "is_active"])
    );
    expect(adminCourseFilterFields).toEqual(
      expect.arrayContaining(["search", "status", "category", "level", "instructorId"])
    );
    expect(courseStatsFields).toEqual(
      expect.arrayContaining([
        "course_id",
        "enrollment_count",
        "active_count",
        "completed_count",
        "average_progress_percent",
        "lesson_count",
        "total_duration_min"
      ])
    );
    expect(auditLogFields).toEqual(
      expect.arrayContaining([
        "_id",
        "actor",
        "actor_id",
        "action",
        "target_type",
        "target_id",
        "request_id",
        "ip",
        "user_agent",
        "metadata",
        "created_at"
      ])
    );
    expect(auditLogFilterFields).toEqual(
      expect.arrayContaining(["actorId", "action", "target_type", "target_id", "date_from", "date_to"])
    );
    expect(auditLogListFields).toEqual(expect.arrayContaining(["logs", "pagination"]));
    expect(dashboardFields).toEqual(expect.arrayContaining(["users", "courses", "tickets", "audit"]));
    expect(queryFields).toEqual(
      expect.arrayContaining([
        "getAdminDashboardSummary",
        "getAllUsers",
        "getUserById",
        "getAllCoursesAdmin",
        "getCourseStats",
        "getAuditLogs",
        "getAuditLogById"
      ])
    );
    expect(mutationFields).toEqual(
      expect.arrayContaining(["updateUserRole", "toggleUserActive", "archiveCourse"])
    );
    expect(mutationArgsByName.updateUserRole).toEqual(
      expect.arrayContaining(["userId", "roles"])
    );
    expect(mutationArgsByName.toggleUserActive).toEqual(
      expect.arrayContaining(["userId", "isActive"])
    );
    expect(mutationArgsByName.archiveCourse).toEqual(expect.arrayContaining(["id", "reason"]));
    expect(mutationFields).not.toEqual(
      expect.arrayContaining(["createAuditLog", "updateAuditLog", "deleteAuditLog"])
    );
  });
});
