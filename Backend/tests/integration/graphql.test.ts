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
