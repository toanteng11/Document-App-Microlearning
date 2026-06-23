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
