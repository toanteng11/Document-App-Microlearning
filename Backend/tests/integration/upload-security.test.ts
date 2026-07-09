import fs from "node:fs/promises";
import path from "node:path";
import express from "express";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app/createApp";
import { env } from "../../src/config/env";
import { CourseModel } from "../../src/models/Course.model";
import { AuditLogModel } from "../../src/models/AuditLog.model";
import { LessonModel } from "../../src/models/Lesson.model";
import { SectionModel } from "../../src/models/Section.model";
import { UploadAssetModel } from "../../src/models/UploadAsset.model";
import { UserModel, type UserRole } from "../../src/models/User.model";
import { createRateLimitMiddleware } from "../../src/middlewares/rateLimit.middleware";
import { errorMiddleware } from "../../src/middlewares/error.middleware";
import { requestIdMiddleware } from "../../src/middlewares/requestId.middleware";
import { hashPassword } from "../../src/modules/auth/password.service";
import { dryRunAuditRetention } from "../../src/modules/audit/audit-retention.job";
import { cleanupUploadAssets } from "../../src/modules/upload/upload-cleanup.job";
import { resetUploadRateLimitForTests } from "../../src/modules/upload/upload.routes";
import {
  clearMemoryDatabase,
  startMemoryDatabase,
  stopMemoryDatabase
} from "../helpers/mongo-memory";

const testPassword = "Password123";
const pngBuffer = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.from("tiny-png")
]);
const mp4Buffer = Buffer.concat([
  Buffer.from([0x00, 0x00, 0x00, 0x18]),
  Buffer.from("ftyp"),
  Buffer.from("mp42tiny-video")
]);

const loginMutation = `
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      accessToken
      user {
        _id
        roles
      }
    }
  }
`;

async function createUser(input: { fullName: string; email: string; roles: UserRole[] }) {
  return UserModel.create({
    full_name: input.fullName,
    email: input.email,
    password_hash: await hashPassword(testPassword),
    roles: input.roles,
    is_active: true
  });
}

async function loginAs(app: Awaited<ReturnType<typeof createApp>>, email: string) {
  const response = await request(app)
    .post("/graphql")
    .send({
      query: loginMutation,
      variables: {
        email,
        password: testPassword
      }
    })
    .expect(200);

  expect(response.body.errors).toBeUndefined();
  return response.body.data.login.accessToken as string;
}

function attachPng(test: request.Test, filename = "avatar.png") {
  return test.attach("file", pngBuffer, {
    filename,
    contentType: "image/png"
  });
}

async function resetLocalUploadDirectory() {
  await fs.rm(path.resolve(process.cwd(), env.LOCAL_UPLOAD_DIR), {
    recursive: true,
    force: true
  });
}

describe("Sprint 7 upload/security backend", () => {
  let app: Awaited<ReturnType<typeof createApp>>;

  beforeAll(async () => {
    await startMemoryDatabase();
    app = await createApp();
    await Promise.all([
      UploadAssetModel.syncIndexes(),
      CourseModel.syncIndexes(),
      SectionModel.syncIndexes(),
      LessonModel.syncIndexes()
    ]);
  });

  beforeEach(async () => {
    env.CSRF_ENABLED = false;
    resetUploadRateLimitForTests();
    await clearMemoryDatabase();
    await resetLocalUploadDirectory();
  });

  afterAll(async () => {
    env.CSRF_ENABLED = false;
    await resetLocalUploadDirectory();
    await stopMemoryDatabase();
  });

  it("defines upload asset indexes from the Sprint 7 database plan", () => {
    const indexes = UploadAssetModel.schema.indexes().map(([fields]) => fields);

    expect(indexes).toEqual(
      expect.arrayContaining([
        { storage_key: 1 },
        { owner_id: 1, created_at: -1 },
        { usage_type: 1, status: 1, created_at: -1 },
        { linked_to_type: 1, linked_to_id: 1 },
        { status: 1, created_at: 1 },
        { checksum_sha256: 1 }
      ])
    );
  });

  it("uploads a learner avatar and links it when profile is updated", async () => {
    await createUser({
      fullName: "Learner Upload",
      email: "learner.upload@example.test",
      roles: ["learner"]
    });
    const accessToken = await loginAs(app, "learner.upload@example.test");

    const uploadResponse = await attachPng(
      request(app).post("/upload/avatar").set("Authorization", `Bearer ${accessToken}`)
    ).expect(201);

    expect(uploadResponse.body.asset).toMatchObject({
      usage_type: "avatar",
      mime_type: "image/png",
      extension: "png",
      provider: "local"
    });
    expect(uploadResponse.body.asset.public_url).toContain("/uploads/");
    expect(uploadResponse.body.asset.public_url).not.toContain("avatar.png");

    const profileResponse = await request(app)
      .post("/graphql")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        query: `
          mutation UpdateMyProfile($input: UpdateMyProfileInput!) {
            updateMyProfile(input: $input) {
              _id
              avatar_url
            }
          }
        `,
        variables: {
          input: {
            avatar_url: uploadResponse.body.asset.public_url
          }
        }
      })
      .expect(200);

    expect(profileResponse.body.errors).toBeUndefined();
    const linkedAsset = await UploadAssetModel.findById(uploadResponse.body.asset._id).lean();

    expect(linkedAsset).toMatchObject({
      status: "linked",
      linked_to_type: "user"
    });
  });

  it("allows instructor media upload and links course and lesson assets by URL", async () => {
    const instructor = await createUser({
      fullName: "Instructor Upload",
      email: "instructor.upload@example.test",
      roles: ["instructor"]
    });
    const accessToken = await loginAs(app, "instructor.upload@example.test");
    const course = await CourseModel.create({
      title: "Upload Ready Course",
      description: "Course used to verify upload linking for Sprint 7.",
      instructor_id: instructor._id,
      price: 0,
      level: "beginner",
      category: "technology",
      tags: ["upload"],
      status: "draft"
    });
    const section = await SectionModel.create({
      course_id: course._id,
      title: "Upload Section",
      order: 1
    });
    const lesson = await LessonModel.create({
      section_id: section._id,
      course_id: course._id,
      title: "Upload Video",
      type: "video",
      order: 1,
      is_free_preview: true,
      duration_min: 1,
      content: {
        video_url: "https://example.test/old-video.mp4",
        thumbnail_url: null,
        duration_seconds: 60,
        transcript: null
      }
    });

    const thumbnailResponse = await attachPng(
      request(app)
        .post("/upload/course-thumbnail")
        .set("Authorization", `Bearer ${accessToken}`),
      "thumbnail.png"
    ).expect(201);

    const updateCourseResponse = await request(app)
      .post("/graphql")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        query: `
          mutation UpdateCourse($id: ID!, $input: UpdateCourseInput!) {
            updateCourse(id: $id, input: $input) {
              _id
              thumbnail_url
            }
          }
        `,
        variables: {
          id: String(course._id),
          input: {
            thumbnail_url: thumbnailResponse.body.asset.public_url
          }
        }
      })
      .expect(200);

    expect(updateCourseResponse.body.errors).toBeUndefined();

    const videoResponse = await request(app)
      .post("/upload/lesson-video")
      .set("Authorization", `Bearer ${accessToken}`)
      .attach("file", mp4Buffer, {
        filename: "lesson.mp4",
        contentType: "video/mp4"
      })
      .expect(201);

    const updateLessonResponse = await request(app)
      .post("/graphql")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        query: `
          mutation UpdateLesson($id: ID!, $input: UpdateLessonInput!) {
            updateLesson(id: $id, input: $input) {
              _id
              content {
                __typename
                ... on VideoContent {
                  video_url
                }
              }
            }
          }
        `,
        variables: {
          id: String(lesson._id),
          input: {
            content: {
              video_url: videoResponse.body.asset.public_url,
              duration_seconds: 90
            }
          }
        }
      })
      .expect(200);

    expect(updateLessonResponse.body.errors).toBeUndefined();

    const linkedAssets = await UploadAssetModel.find({
      _id: { $in: [thumbnailResponse.body.asset._id, videoResponse.body.asset._id] }
    }).lean();

    expect(linkedAssets).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          usage_type: "course_thumbnail",
          status: "linked",
          linked_to_type: "course",
          linked_to_id: String(course._id)
        }),
        expect.objectContaining({
          usage_type: "lesson_video",
          status: "linked",
          linked_to_type: "lesson",
          linked_to_id: String(lesson._id)
        })
      ])
    );
  });

  it("rejects forbidden role, missing file, bad magic bytes and oversized file", async () => {
    await createUser({
      fullName: "Learner Forbidden",
      email: "learner.forbidden@example.test",
      roles: ["learner"]
    });
    const accessToken = await loginAs(app, "learner.forbidden@example.test");

    const forbiddenResponse = await attachPng(
      request(app)
        .post("/upload/course-thumbnail")
        .set("Authorization", `Bearer ${accessToken}`)
    ).expect(403);

    expect(forbiddenResponse.body.error).toMatchObject({
      code: "FORBIDDEN",
      statusCode: 403
    });
    expect(forbiddenResponse.body.error.details.domainCode).toBe("ROLE_REQUIRED");

    const missingFileResponse = await request(app)
      .post("/upload/avatar")
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(400);

    expect(missingFileResponse.body.error.code).toBe("UPLOAD_FILE_REQUIRED");

    const spoofResponse = await request(app)
      .post("/upload/avatar")
      .set("Authorization", `Bearer ${accessToken}`)
      .attach("file", Buffer.from("not-a-real-png"), {
        filename: "spoofed.png",
        contentType: "image/png"
      })
      .expect(400);

    expect(spoofResponse.body.error).toMatchObject({
      code: "UPLOAD_INVALID_TYPE",
      statusCode: 400
    });

    const oversizedResponse = await request(app)
      .post("/upload/avatar")
      .set("Authorization", `Bearer ${accessToken}`)
      .attach("file", Buffer.alloc(env.UPLOAD_MAX_AVATAR_MB * 1024 * 1024 + 1), {
        filename: "too-large.png",
        contentType: "image/png"
      })
      .expect(413);

    expect(oversizedResponse.body.error.code).toBe("UPLOAD_FILE_TOO_LARGE");
  });

  it("enforces CSRF only for cookie-mode upload while allowing bearer-token upload", async () => {
    env.CSRF_ENABLED = true;
    await createUser({
      fullName: "Learner Csrf",
      email: "learner.csrf@example.test",
      roles: ["learner"]
    });
    const agent = request.agent(app);
    const loginResponse = await agent
      .post("/graphql")
      .send({
        query: loginMutation,
        variables: {
          email: "learner.csrf@example.test",
          password: testPassword
        }
      })
      .expect(200);

    expect(loginResponse.body.errors).toBeUndefined();

    const csrfResponse = await attachPng(agent.post("/upload/avatar")).expect(403);

    expect(csrfResponse.body.error).toMatchObject({
      code: "FORBIDDEN",
      statusCode: 403
    });
    expect(csrfResponse.body.error.details.domainCode).toBe("CSRF_INVALID");

    await attachPng(
      request(app)
        .post("/upload/avatar")
        .set("Authorization", `Bearer ${loginResponse.body.data.login.accessToken}`)
    ).expect(201);
  });

  it("returns safe metrics and supports upload cleanup dry-run", async () => {
    const learner = await createUser({
      fullName: "Learner Cleanup",
      email: "learner.cleanup@example.test",
      roles: ["learner"]
    });
    const oldAsset = await UploadAssetModel.create({
      owner_id: learner._id,
      usage_type: "avatar",
      provider: "local",
      storage_key: "test/avatar/old.png",
      public_url: "http://localhost:4000/uploads/test/avatar/old.png",
      original_name: "old.png",
      mime_type: "image/png",
      extension: "png",
      size_bytes: 10,
      checksum_sha256: "abc",
      status: "orphaned"
    });

    await UploadAssetModel.collection.updateOne(
      { _id: oldAsset._id },
      {
        $set: {
          created_at: new Date(Date.now() - 48 * 60 * 60 * 1000)
        }
      }
    );

    const summary = await cleanupUploadAssets("dry-run");

    expect(summary).toMatchObject({
      mode: "dry-run",
      matched: 1,
      deleted: 0,
      failed: 0
    });

    const metricsResponse = await request(app).get("/metrics").expect(200);

    expect(metricsResponse.body).toMatchObject({
      service: "microlearning-api",
      requests: expect.any(Object),
      upload: expect.any(Object),
      rateLimit: expect.any(Object)
    });
    expect(JSON.stringify(metricsResponse.body)).not.toMatch(/token|password|cookie/i);
  });

  it("supports audit retention dry-run without deleting audit logs", async () => {
    const auditLog = await AuditLogModel.create({
      action: "upload.test",
      target_type: "system",
      target_id: "retention-test",
      metadata: {
        safe: true
      }
    });

    await AuditLogModel.collection.updateOne(
      { _id: auditLog._id },
      {
        $set: {
          created_at: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000)
        }
      }
    );

    const summary = await dryRunAuditRetention();

    expect(summary).toMatchObject({
      mode: "dry-run",
      retentionDays: env.AUDIT_RETENTION_DAYS,
      matched: 1,
      deleted: 0
    });
    await expect(AuditLogModel.countDocuments()).resolves.toBe(1);
  });

  it("returns stable 429 headers from the in-memory rate limiter", async () => {
    const limitedApp = express();
    const limiter = createRateLimitMiddleware({
      limit: 1,
      windowMs: 60_000,
      keyGenerator: () => "upload-test"
    });

    limitedApp.use(requestIdMiddleware);
    limitedApp.get("/limited", limiter, (_req, res) => {
      res.status(200).json({ ok: true });
    });
    limitedApp.use(errorMiddleware);

    await request(limitedApp).get("/limited").expect(200);
    const response = await request(limitedApp).get("/limited").expect(429);

    expect(response.headers["retry-after"]).toBeTruthy();
    expect(response.headers["x-ratelimit-limit"]).toBe("1");
    expect(response.body.error.code).toBe("RATE_LIMITED");
  });
});
