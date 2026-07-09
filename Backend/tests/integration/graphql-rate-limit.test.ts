import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { errorMiddleware } from "../../src/middlewares/error.middleware";
import { createGraphQLRateLimitMiddleware } from "../../src/middlewares/rateLimit.middleware";
import { requestIdMiddleware } from "../../src/middlewares/requestId.middleware";

function createLimitedGraphQLApp() {
  const app = express();
  const limiter = createGraphQLRateLimitMiddleware();

  app.use(requestIdMiddleware);
  app.use(express.json());
  app.post("/graphql", limiter, (_req, res) => {
    res.status(200).json({ data: { ok: true } });
  });
  app.use(errorMiddleware);

  return { app, limiter };
}

describe("GraphQL rate limiting", () => {
  it("scopes auth attempts by operation and email so role switching is not blocked by another account", async () => {
    const { app, limiter } = createLimitedGraphQLApp();
    const loginPayload = (email: string) => ({
      operationName: "Login",
      query: `
        mutation Login($email: String!, $password: String!) {
          login(email: $email, password: $password) {
            accessToken
          }
        }
      `,
      variables: {
        email,
        password: "Password123"
      }
    });

    try {
      for (let attempt = 0; attempt < 10; attempt += 1) {
        await request(app)
          .post("/graphql")
          .send(loginPayload("admin.sprint8@example.test"))
          .expect(200);
      }

      const blockedResponse = await request(app)
        .post("/graphql")
        .send(loginPayload("admin.sprint8@example.test"))
        .expect(429);

      expect(blockedResponse.body.error.code).toBe("RATE_LIMITED");

      await request(app)
        .post("/graphql")
        .send(loginPayload("instructor.sprint8@example.test"))
        .expect(200);
    } finally {
      limiter.reset();
    }
  });

  it("does not let normal page traffic exhaust the login bucket", async () => {
    const { app, limiter } = createLimitedGraphQLApp();
    const dashboardPayload = {
      operationName: "GetPublishedCourses",
      query: `
        query GetPublishedCourses {
          publishedCourses {
            items {
              _id
            }
          }
        }
      `
    };
    const loginPayload = {
      operationName: "Login",
      query: `
        mutation Login($email: String!, $password: String!) {
          login(email: $email, password: $password) {
            accessToken
          }
        }
      `,
      variables: {
        email: "learner.sprint8@example.test",
        password: "Password123"
      }
    };

    try {
      for (let attempt = 0; attempt < 100; attempt += 1) {
        await request(app).post("/graphql").send(dashboardPayload).expect(200);
      }

      await request(app).post("/graphql").send(dashboardPayload).expect(429);
      await request(app).post("/graphql").send(loginPayload).expect(200);
    } finally {
      limiter.reset();
    }
  });

  it("allows logout even when a public operation bucket is exhausted", async () => {
    const { app, limiter } = createLimitedGraphQLApp();
    const mePayload = {
      operationName: "Me",
      query: `
        query Me {
          me {
            _id
          }
        }
      `
    };
    const logoutPayload = {
      operationName: "Logout",
      query: `
        mutation Logout {
          logout {
            success
          }
        }
      `
    };

    try {
      for (let attempt = 0; attempt < 100; attempt += 1) {
        await request(app).post("/graphql").send(mePayload).expect(200);
      }

      await request(app).post("/graphql").send(mePayload).expect(429);
      await request(app).post("/graphql").send(logoutPayload).expect(200);
    } finally {
      limiter.reset();
    }
  });
});
