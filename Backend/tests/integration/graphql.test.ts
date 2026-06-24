import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app/createApp";
import { resetPaymentSessionStore } from "../../src/modules/payments/payment-session.service";

describe("GraphQL bootstrap", () => {
  beforeEach(() => {
    resetPaymentSessionStore();
  });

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
    expect(mutationFields).toEqual(
      expect.arrayContaining(["createCourse", "updateCourse", "publishCourse", "archiveCourse"])
    );
    expect(mutationArgsByName.archiveCourse).toEqual(expect.arrayContaining(["id", "reason"]));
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

  it("supports the MVP mock payment session flow", async () => {
    const app = await createApp();

    const createResponse = await request(app)
      .post("/graphql")
      .send({
        query: `
          mutation CreatePaymentSession($courseId: ID!) {
            createPaymentSession(courseId: $courseId) {
              _id
              amount
              currency
              status
              expires_at
              course {
                _id
                title
                price
              }
            }
          }
        `,
        variables: {
          courseId: "course_demo_paid_001"
        }
      })
      .expect(200);

    expect(createResponse.body.errors).toBeUndefined();
    expect(createResponse.body.data.createPaymentSession).toMatchObject({
      amount: 299000,
      currency: "VND",
      status: "pending",
      course: {
        _id: "course_demo_paid_001",
        title: "React Microlearning Basic",
        price: 299000
      }
    });

    const sessionId = createResponse.body.data.createPaymentSession._id;

    const sessionResponse = await request(app)
      .post("/graphql")
      .send({
        query: `
          query GetPaymentSession($id: ID!) {
            getPaymentSession(id: $id) {
              _id
              status
              amount
            }
          }
        `,
        variables: {
          id: sessionId
        }
      })
      .expect(200);

    expect(sessionResponse.body.data.getPaymentSession).toMatchObject({
      _id: sessionId,
      status: "pending",
      amount: 299000
    });

    const confirmResponse = await request(app)
      .post("/graphql")
      .send({
        query: `
          mutation ConfirmPaymentSession($id: ID!) {
            confirmPaymentSession(id: $id) {
              session {
                _id
                status
                paid_at
              }
              enrollment {
                course_id
                learner_id
                status
                progress_percent
              }
            }
          }
        `,
        variables: {
          id: sessionId
        }
      })
      .expect(200);

    expect(confirmResponse.body.errors).toBeUndefined();
    expect(confirmResponse.body.data.confirmPaymentSession).toMatchObject({
      session: {
        _id: sessionId,
        status: "paid"
      },
      enrollment: {
        course_id: "course_demo_paid_001",
        learner_id: "learner_dev_001",
        status: "active",
        progress_percent: 0
      }
    });
    expect(confirmResponse.body.data.confirmPaymentSession.session.paid_at).toBeTruthy();
  });
});
