import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app/createApp";

describe("health endpoints", () => {
  it("returns app health without requiring database readiness", async () => {
    const app = await createApp();

    const response = await request(app).get("/health").expect(200);

    expect(response.body.status).toBe("ok");
    expect(response.body.requestId).toBeTruthy();
    expect(response.headers["x-request-id"]).toBeTruthy();
  });

  it("preserves incoming X-Request-Id for traceability", async () => {
    const app = await createApp();
    const requestId = "test-request-id-001";

    const response = await request(app).get("/health").set("X-Request-Id", requestId).expect(200);

    expect(response.body.requestId).toBe(requestId);
    expect(response.headers["x-request-id"]).toBe(requestId);
  });

  it("returns not_ready when MongoDB is not connected", async () => {
    const app = await createApp();

    const response = await request(app).get("/ready").expect(503);

    expect(response.body.status).toBe("not_ready");
    expect(response.body.checks.database.status).toBe("disconnected");
  });

  it("returns a standard error envelope for unknown routes", async () => {
    const app = await createApp();

    const response = await request(app).get("/missing-route").expect(404);

    expect(response.body.error).toMatchObject({
      message: "Route not found",
      code: "NOT_FOUND",
      statusCode: 404
    });
    expect(response.body.error.requestId).toBeTruthy();
  });
});
