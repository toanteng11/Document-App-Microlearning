import request from "supertest";
import { Types } from "mongoose";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app/createApp";
import { CourseModel } from "../../src/models/Course.model";
import { EnrollmentModel } from "../../src/models/Enrollment.model";
import { LessonModel } from "../../src/models/Lesson.model";
import { LessonProgressModel } from "../../src/models/LessonProgress.model";
import { NotificationModel } from "../../src/models/Notification.model";
import { PaymentSessionModel } from "../../src/models/PaymentSession.model";
import { SectionModel } from "../../src/models/Section.model";
import { UserModel, type UserRole } from "../../src/models/User.model";
import { hashPassword } from "../../src/modules/auth/password.service";
import {
  clearMemoryDatabase,
  startMemoryDatabase,
  stopMemoryDatabase
} from "../helpers/mongo-memory";

const testPassword = "Password123";

const loginMutation = `
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      user {
        _id
        email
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
  const agent = request.agent(app);
  const response = await agent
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
  return agent;
}

async function seedUsers() {
  const instructor = await createUser({
    fullName: "Sprint Four Instructor",
    email: "instructor.s4@example.test",
    roles: ["instructor"]
  });
  const learner = await createUser({
    fullName: "Sprint Four Learner",
    email: "learner.s4@example.test",
    roles: ["learner"]
  });

  return {
    instructor,
    learner
  };
}

async function seedPublishedCourse(input: {
  instructorId: Types.ObjectId;
  title: string;
  price: number;
}) {
  const course = await CourseModel.create({
    title: input.title,
    description: "A published Sprint 4 course with enrollment and progress coverage.",
    instructor_id: input.instructorId,
    price: input.price,
    level: "beginner",
    category: "technology",
    tags: ["sprint4", "learning"],
    status: "published",
    total_lessons: 3,
    total_duration_min: 12,
    enrollment_count: 0
  });
  const section = await SectionModel.create({
    course_id: course._id,
    title: "Core Sprint 4 Lessons",
    order: 1
  });
  const videoLesson = await LessonModel.create({
    section_id: section._id,
    course_id: course._id,
    title: "Video checkpoint",
    type: "video",
    order: 1,
    is_free_preview: true,
    duration_min: 2,
    content: {
      video_url: "https://example.com/sprint-4-video.mp4",
      duration_seconds: 100,
      transcript: "Sprint 4 video transcript."
    }
  });
  const flashcardLesson = await LessonModel.create({
    section_id: section._id,
    course_id: course._id,
    title: "Flashcard checkpoint",
    type: "flashcard",
    order: 2,
    is_free_preview: false,
    duration_min: 5,
    content: {
      cards: [
        {
          front: "What is enrollment?",
          back: "Access permission for a course."
        },
        {
          front: "What is progress?",
          back: "Completion state for lessons."
        }
      ]
    }
  });
  const articleLesson = await LessonModel.create({
    section_id: section._id,
    course_id: course._id,
    title: "Locked article checkpoint",
    type: "article",
    order: 3,
    is_free_preview: false,
    duration_min: 5,
    content: {
      body: "This locked article content is long enough for realistic learner access checks after enrollment has been granted.",
      reading_time_min: 5
    }
  });

  return {
    course,
    section,
    videoLesson,
    flashcardLesson,
    articleLesson
  };
}

function modelIndexKeys() {
  return {
    enrollments: EnrollmentModel.schema.indexes().map(([fields]) => fields),
    paymentSessions: PaymentSessionModel.schema.indexes().map(([fields]) => fields),
    lessonProgress: LessonProgressModel.schema.indexes().map(([fields]) => fields)
  };
}

describe("Sprint 4 Enrollment/Payment/Progress GraphQL", () => {
  let app: Awaited<ReturnType<typeof createApp>>;

  beforeAll(async () => {
    await startMemoryDatabase();
    app = await createApp();
    await Promise.all([
      UserModel.syncIndexes(),
      CourseModel.syncIndexes(),
      SectionModel.syncIndexes(),
      LessonModel.syncIndexes(),
      EnrollmentModel.syncIndexes(),
      PaymentSessionModel.syncIndexes(),
      LessonProgressModel.syncIndexes()
    ]);
  });

  beforeEach(async () => {
    await clearMemoryDatabase();
  });

  afterAll(async () => {
    await stopMemoryDatabase();
  });

  it("defines the Sprint 4 enrollment, payment session and lesson progress indexes", () => {
    const indexes = modelIndexKeys();

    expect(indexes.enrollments).toEqual(
      expect.arrayContaining([
        { learner_id: 1, course_id: 1 },
        { learner_id: 1, status: 1 },
        { course_id: 1, status: 1 },
        { learner_id: 1, last_accessed_at: -1 }
      ])
    );
    expect(indexes.paymentSessions).toEqual(
      expect.arrayContaining([
        { learner_id: 1, course_id: 1, status: 1, created_at: -1 },
        { expires_at: 1 },
        { enrollment_id: 1 }
      ])
    );
    expect(indexes.lessonProgress).toEqual(
      expect.arrayContaining([
        { enrollment_id: 1, lesson_id: 1 },
        { learner_id: 1, lesson_id: 1 },
        { enrollment_id: 1, is_completed: 1 }
      ])
    );
  });

  it("supports free course enrollment, duplicate protection, listing, cancel and re-enroll", async () => {
    const { instructor } = await seedUsers();
    const { course } = await seedPublishedCourse({
      instructorId: instructor._id,
      title: "Free Sprint Four Course",
      price: 0
    });
    const learnerAgent = await loginAs(app, "learner.s4@example.test");

    const enrollResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation EnrollCourse($courseId: ID!) {
            enrollCourse(courseId: $courseId) {
              _id
              status
              progress_percent
              course {
                _id
                title
              }
              learner {
                email
              }
            }
          }
        `,
        variables: {
          courseId: String(course._id)
        }
      })
      .expect(200);

    expect(enrollResponse.body.errors).toBeUndefined();
    const enrollmentId = enrollResponse.body.data.enrollCourse._id as string;
    expect(enrollResponse.body.data.enrollCourse).toMatchObject({
      status: "active",
      progress_percent: 0,
      course: {
        title: "Free Sprint Four Course"
      },
      learner: {
        email: "learner.s4@example.test"
      }
    });
    await expect(CourseModel.findById(course._id)).resolves.toMatchObject({
      enrollment_count: 1
    });

    const duplicateResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation EnrollCourse($courseId: ID!) {
            enrollCourse(courseId: $courseId) {
              _id
            }
          }
        `,
        variables: {
          courseId: String(course._id)
        }
      })
      .expect(200);

    expect(duplicateResponse.body.errors[0].extensions).toMatchObject({
      code: "CONFLICT",
      domainCode: "ENROLLMENT_ALREADY_EXISTS"
    });

    const listResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          query MyEnrollments($status: EnrollmentStatus) {
            getMyEnrollments(status: $status) {
              enrollments {
                _id
                status
                course {
                  title
                }
              }
              pagination {
                total
              }
            }
          }
        `,
        variables: {
          status: "active"
        }
      })
      .expect(200);

    expect(listResponse.body.errors).toBeUndefined();
    expect(listResponse.body.data.getMyEnrollments.pagination.total).toBe(1);

    const cancelResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation CancelEnrollment($enrollmentId: ID!) {
            cancelEnrollment(enrollmentId: $enrollmentId) {
              _id
              status
            }
          }
        `,
        variables: {
          enrollmentId
        }
      })
      .expect(200);

    expect(cancelResponse.body.errors).toBeUndefined();
    expect(cancelResponse.body.data.cancelEnrollment.status).toBe("cancelled");

    const reEnrollResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation EnrollCourse($courseId: ID!) {
            enrollCourse(courseId: $courseId) {
              _id
              status
              progress_percent
            }
          }
        `,
        variables: {
          courseId: String(course._id)
        }
      })
      .expect(200);

    expect(reEnrollResponse.body.errors).toBeUndefined();
    expect(reEnrollResponse.body.data.enrollCourse).toMatchObject({
      _id: enrollmentId,
      status: "active",
      progress_percent: 0
    });
    await expect(CourseModel.findById(course._id)).resolves.toMatchObject({
      enrollment_count: 1
    });
  });

  it("supports the paid course mock payment flow and rejects expired sessions", async () => {
    const { instructor, learner } = await seedUsers();
    const { course } = await seedPublishedCourse({
      instructorId: instructor._id,
      title: "Paid Sprint Four Course",
      price: 299000
    });
    const { course: expiredCourse } = await seedPublishedCourse({
      instructorId: instructor._id,
      title: "Expired Payment Course",
      price: 199000
    });
    const learnerAgent = await loginAs(app, "learner.s4@example.test");

    const createResponse = await learnerAgent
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
                title
                price
              }
              learner {
                email
              }
            }
          }
        `,
        variables: {
          courseId: String(course._id)
        }
      })
      .expect(200);

    expect(createResponse.body.errors).toBeUndefined();
    const sessionId = createResponse.body.data.createPaymentSession._id as string;
    expect(createResponse.body.data.createPaymentSession).toMatchObject({
      amount: 299000,
      currency: "VND",
      status: "pending",
      course: {
        title: "Paid Sprint Four Course",
        price: 299000
      },
      learner: {
        email: "learner.s4@example.test"
      }
    });

    const reusableResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation CreatePaymentSession($courseId: ID!) {
            createPaymentSession(courseId: $courseId) {
              _id
              status
            }
          }
        `,
        variables: {
          courseId: String(course._id)
        }
      })
      .expect(200);

    expect(reusableResponse.body.errors).toBeUndefined();
    expect(reusableResponse.body.data.createPaymentSession).toMatchObject({
      _id: sessionId,
      status: "pending"
    });

    const confirmResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation ConfirmPaymentSession($id: ID!) {
            confirmPaymentSession(id: $id) {
              session {
                _id
                status
                paid_at
                enrollment {
                  _id
                }
              }
              enrollment {
                _id
                status
                progress_percent
                course {
                  title
                }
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
    const enrollmentId = confirmResponse.body.data.confirmPaymentSession.enrollment._id as string;
    expect(confirmResponse.body.data.confirmPaymentSession).toMatchObject({
      session: {
        _id: sessionId,
        status: "paid",
        enrollment: {
          _id: enrollmentId
        }
      },
      enrollment: {
        status: "active",
        progress_percent: 0,
        course: {
          title: "Paid Sprint Four Course"
        }
      }
    });
    expect(confirmResponse.body.data.confirmPaymentSession.session.paid_at).toBeTruthy();

    const idempotentConfirmResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation ConfirmPaymentSession($id: ID!) {
            confirmPaymentSession(id: $id) {
              session {
                status
              }
              enrollment {
                _id
              }
            }
          }
        `,
        variables: {
          id: sessionId
        }
      })
      .expect(200);

    expect(idempotentConfirmResponse.body.errors).toBeUndefined();
    expect(idempotentConfirmResponse.body.data.confirmPaymentSession).toMatchObject({
      session: {
        status: "paid"
      },
      enrollment: {
        _id: enrollmentId
      }
    });

    const expiredSession = await PaymentSessionModel.create({
      learner_id: learner._id,
      course_id: expiredCourse._id,
      amount: expiredCourse.price,
      currency: "VND",
      status: "pending",
      expires_at: new Date(Date.now() - 60_000),
      paid_at: null,
      enrollment_id: null
    });
    const expiredResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation ConfirmPaymentSession($id: ID!) {
            confirmPaymentSession(id: $id) {
              session {
                status
              }
            }
          }
        `,
        variables: {
          id: String(expiredSession._id)
        }
      })
      .expect(200);

    expect(expiredResponse.body.errors[0].extensions).toMatchObject({
      code: "PAYMENT_SESSION_EXPIRED"
    });
    await expect(PaymentSessionModel.findById(expiredSession._id)).resolves.toMatchObject({
      status: "expired"
    });
  });

  it("tracks lesson progress, enforces video threshold and completes the enrollment", async () => {
    const { instructor, learner } = await seedUsers();
    const { course, videoLesson, flashcardLesson, articleLesson } = await seedPublishedCourse({
      instructorId: instructor._id,
      title: "Progress Sprint Four Course",
      price: 0
    });
    const learnerAgent = await loginAs(app, "learner.s4@example.test");
    const enrollResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation EnrollCourse($courseId: ID!) {
            enrollCourse(courseId: $courseId) {
              _id
            }
          }
        `,
        variables: {
          courseId: String(course._id)
        }
      })
      .expect(200);
    const enrollmentId = enrollResponse.body.data.enrollCourse._id as string;

    const prematureVideoCompleteResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation MarkLessonComplete($enrollmentId: ID!, $lessonId: ID!) {
            markLessonComplete(enrollmentId: $enrollmentId, lessonId: $lessonId) {
              lessonProgress {
                is_completed
              }
            }
          }
        `,
        variables: {
          enrollmentId,
          lessonId: String(videoLesson._id)
        }
      })
      .expect(200);

    expect(prematureVideoCompleteResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      domainCode: "VIDEO_COMPLETION_THRESHOLD_NOT_MET"
    });

    const updateVideoResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation UpdateVideoPosition($enrollmentId: ID!, $lessonId: ID!, $positionSec: Int!) {
            updateVideoPosition(
              enrollmentId: $enrollmentId
              lessonId: $lessonId
              positionSec: $positionSec
            ) {
              last_position_sec
              is_completed
            }
          }
        `,
        variables: {
          enrollmentId,
          lessonId: String(videoLesson._id),
          positionSec: 80
        }
      })
      .expect(200);

    expect(updateVideoResponse.body.errors).toBeUndefined();
    expect(updateVideoResponse.body.data.updateVideoPosition).toMatchObject({
      last_position_sec: 80,
      is_completed: false
    });

    const completeVideoResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation MarkLessonComplete($enrollmentId: ID!, $lessonId: ID!) {
            markLessonComplete(enrollmentId: $enrollmentId, lessonId: $lessonId) {
              lessonProgress {
                is_completed
                completed_at
              }
              enrollment {
                progress_percent
                status
              }
            }
          }
        `,
        variables: {
          enrollmentId,
          lessonId: String(videoLesson._id)
        }
      })
      .expect(200);

    expect(completeVideoResponse.body.errors).toBeUndefined();
    expect(completeVideoResponse.body.data.markLessonComplete.lessonProgress).toMatchObject({
      is_completed: true
    });
    expect(
      completeVideoResponse.body.data.markLessonComplete.enrollment.progress_percent
    ).toBeCloseTo(33.33, 1);
    expect(completeVideoResponse.body.data.markLessonComplete.enrollment.status).toBe("active");

    for (const lessonId of [String(flashcardLesson._id), String(articleLesson._id)]) {
      const completeResponse = await learnerAgent
        .post("/graphql")
        .send({
          query: `
            mutation MarkLessonComplete($enrollmentId: ID!, $lessonId: ID!) {
              markLessonComplete(enrollmentId: $enrollmentId, lessonId: $lessonId) {
                enrollment {
                  status
                  progress_percent
                  completed_at
                }
              }
            }
          `,
          variables: {
            enrollmentId,
            lessonId
          }
        })
        .expect(200);

      expect(completeResponse.body.errors).toBeUndefined();
    }

    const progressResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          query CourseProgress($enrollmentId: ID!) {
            getCourseProgress(enrollmentId: $enrollmentId) {
              enrollment {
                status
                progress_percent
                completed_at
              }
              sections {
                completed_count
                total_count
                lessons {
                  is_completed
                  lesson {
                    title
                  }
                }
              }
            }
          }
        `,
        variables: {
          enrollmentId
        }
      })
      .expect(200);

    expect(progressResponse.body.errors).toBeUndefined();
    expect(progressResponse.body.data.getCourseProgress.enrollment).toMatchObject({
      status: "completed",
      progress_percent: 100
    });
    expect(progressResponse.body.data.getCourseProgress.enrollment.completed_at).toBeTruthy();
    expect(progressResponse.body.data.getCourseProgress.sections).toEqual([
      expect.objectContaining({
        completed_count: 3,
        total_count: 3,
        lessons: expect.arrayContaining([
          expect.objectContaining({
            is_completed: true,
            lesson: {
              title: "Video checkpoint"
            }
          })
        ])
      })
    ]);
    await expect(
      NotificationModel.findOne({
        user_id: learner._id,
        type: "course_complete",
        ref_id: enrollmentId
      })
    ).resolves.toMatchObject({
      title: "Hoan thanh khoa hoc",
      is_read: false
    });
  });

  it("keeps locked lesson content hidden until the learner is enrolled", async () => {
    const { instructor } = await seedUsers();
    const { course, articleLesson } = await seedPublishedCourse({
      instructorId: instructor._id,
      title: "Locked Content Sprint Four Course",
      price: 0
    });

    const publicResponse = await request(app)
      .post("/graphql")
      .send({
        query: `
          query Lesson($id: ID!) {
            getLessonById(id: $id) {
              _id
            }
          }
        `,
        variables: {
          id: String(articleLesson._id)
        }
      })
      .expect(200);

    expect(publicResponse.body.errors[0].extensions.code).toBe("NOT_FOUND");

    const learnerAgent = await loginAs(app, "learner.s4@example.test");
    const lockedBeforeEnrollResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          query Lesson($id: ID!) {
            getLessonById(id: $id) {
              _id
            }
          }
        `,
        variables: {
          id: String(articleLesson._id)
        }
      })
      .expect(200);

    expect(lockedBeforeEnrollResponse.body.errors[0].extensions.code).toBe("NOT_FOUND");

    await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation EnrollCourse($courseId: ID!) {
            enrollCourse(courseId: $courseId) {
              _id
            }
          }
        `,
        variables: {
          courseId: String(course._id)
        }
      })
      .expect(200);

    const unlockedAfterEnrollResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          query Lesson($id: ID!) {
            getLessonById(id: $id) {
              title
              content {
                __typename
                ... on ArticleContent {
                  body
                }
              }
            }
          }
        `,
        variables: {
          id: String(articleLesson._id)
        }
      })
      .expect(200);

    expect(unlockedAfterEnrollResponse.body.errors).toBeUndefined();
    expect(unlockedAfterEnrollResponse.body.data.getLessonById).toMatchObject({
      title: "Locked article checkpoint",
      content: {
        __typename: "ArticleContent",
        body: expect.stringContaining("locked article content")
      }
    });
  });
});
