import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app/createApp";
import { CourseModel } from "../../src/models/Course.model";
import { LessonModel } from "../../src/models/Lesson.model";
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

const lessonFields = `
  _id
  title
  type
  order
  is_free_preview
  duration_min
  content {
    __typename
    ... on VideoContent {
      video_url
      duration_seconds
      transcript
    }
    ... on FlashcardContent {
      cards {
        front
        back
      }
    }
    ... on ArticleContent {
      body
      reading_time_min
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

async function seedUsersAndCourse() {
  const instructorA = await createUser({
    fullName: "Instructor Alpha",
    email: "instructor.alpha.s3@example.test",
    roles: ["instructor"]
  });
  const instructorB = await createUser({
    fullName: "Instructor Beta",
    email: "instructor.beta.s3@example.test",
    roles: ["instructor"]
  });
  const learner = await createUser({
    fullName: "Learner One",
    email: "learner.s3@example.test",
    roles: ["learner"]
  });
  const draftCourse = await CourseModel.create({
    title: "Sprint Three Content Course",
    description: "A draft course for Sprint 3 content tree tests.",
    instructor_id: instructorA._id,
    price: 0,
    level: "beginner",
    category: "technology",
    tags: ["content"],
    status: "draft"
  });
  const otherInstructorCourse = await CourseModel.create({
    title: "Other Instructor Content Course",
    description: "A draft course owned by a different instructor.",
    instructor_id: instructorB._id,
    price: 0,
    level: "beginner",
    category: "technology",
    tags: ["content"],
    status: "draft"
  });

  return {
    instructorA,
    instructorB,
    learner,
    draftCourse,
    otherInstructorCourse
  };
}

async function createSectionViaApi(
  agent: request.SuperAgentTest,
  input: { course_id: string; title: string; description?: string | null }
) {
  const response = await agent
    .post("/graphql")
    .send({
      query: `
        mutation CreateSection($input: CreateSectionInput!) {
          createSection(input: $input) {
            _id
            title
            description
            order
            lesson_count
          }
        }
      `,
      variables: {
        input
      }
    })
    .expect(200);

  expect(response.body.errors).toBeUndefined();
  return response.body.data.createSection as {
    _id: string;
    title: string;
    order: number;
    lesson_count: number;
  };
}

async function createLessonViaApi(agent: request.SuperAgentTest, input: Record<string, unknown>) {
  const response = await agent
    .post("/graphql")
    .send({
      query: `
        mutation CreateLesson($input: CreateLessonInput!) {
          createLesson(input: $input) {
            ${lessonFields}
          }
        }
      `,
      variables: {
        input
      }
    })
    .expect(200);

  expect(response.body.errors).toBeUndefined();
  return response.body.data.createLesson as {
    _id: string;
    title: string;
    type: string;
    order: number;
    is_free_preview: boolean;
  };
}

function indexKeys() {
  return {
    sections: SectionModel.schema.indexes().map(([fields]) => fields),
    lessons: LessonModel.schema.indexes().map(([fields]) => fields)
  };
}

describe("Sprint 3 Section/Lesson Content GraphQL", () => {
  let app: Awaited<ReturnType<typeof createApp>>;

  beforeAll(async () => {
    await startMemoryDatabase();
    app = await createApp();
    await Promise.all([
      CourseModel.syncIndexes(),
      SectionModel.syncIndexes(),
      LessonModel.syncIndexes()
    ]);
  });

  beforeEach(async () => {
    await clearMemoryDatabase();
  });

  afterAll(async () => {
    await stopMemoryDatabase();
  });

  it("defines the Sprint 3 Section and Lesson indexes from the BA database plan", () => {
    expect(indexKeys().sections).toEqual(
      expect.arrayContaining([{ course_id: 1, order: 1 }, { course_id: 1 }])
    );
    expect(indexKeys().lessons).toEqual(
      expect.arrayContaining([{ section_id: 1, order: 1 }, { course_id: 1 }, { section_id: 1 }])
    );
  });

  it("allows the owner instructor to create and reorder sections with full-list validation", async () => {
    const { draftCourse } = await seedUsersAndCourse();
    const instructorAgent = await loginAs(app, "instructor.alpha.s3@example.test");
    const learnerAgent = await loginAs(app, "learner.s3@example.test");

    const introSection = await createSectionViaApi(instructorAgent, {
      course_id: String(draftCourse._id),
      title: "Introduction"
    });
    const practiceSection = await createSectionViaApi(instructorAgent, {
      course_id: String(draftCourse._id),
      title: "Practice"
    });

    expect(introSection).toMatchObject({
      title: "Introduction",
      order: 1,
      lesson_count: 0
    });
    expect(practiceSection.order).toBe(2);

    const learnerResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation CreateSection($input: CreateSectionInput!) {
            createSection(input: $input) {
              _id
            }
          }
        `,
        variables: {
          input: {
            course_id: String(draftCourse._id),
            title: "Learner Section"
          }
        }
      })
      .expect(200);

    expect(learnerResponse.body.errors[0].extensions.code).toBe("FORBIDDEN");

    const invalidCreateResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation CreateSection($input: CreateSectionInput!) {
            createSection(input: $input) {
              _id
            }
          }
        `,
        variables: {
          input: {
            course_id: String(draftCourse._id),
            title: "A"
          }
        }
      })
      .expect(200);

    expect(invalidCreateResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "title"
    });

    const invalidReorderResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation ReorderSections($courseId: ID!, $sectionIds: [ID!]!) {
            reorderSections(courseId: $courseId, sectionIds: $sectionIds) {
              _id
            }
          }
        `,
        variables: {
          courseId: String(draftCourse._id),
          sectionIds: [practiceSection._id, practiceSection._id]
        }
      })
      .expect(200);

    expect(invalidReorderResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "sectionIds"
    });

    const reorderResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation ReorderSections($courseId: ID!, $sectionIds: [ID!]!) {
            reorderSections(courseId: $courseId, sectionIds: $sectionIds) {
              _id
              title
              order
            }
          }
        `,
        variables: {
          courseId: String(draftCourse._id),
          sectionIds: [practiceSection._id, introSection._id]
        }
      })
      .expect(200);

    expect(reorderResponse.body.errors).toBeUndefined();
    expect(reorderResponse.body.data.reorderSections).toEqual([
      expect.objectContaining({
        title: "Practice",
        order: 1
      }),
      expect.objectContaining({
        title: "Introduction",
        order: 2
      })
    ]);

    const updateResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation UpdateSection($id: ID!, $input: UpdateSectionInput!) {
            updateSection(id: $id, input: $input) {
              _id
              title
              description
              order
            }
          }
        `,
        variables: {
          id: introSection._id,
          input: {
            title: "Updated introduction",
            description: "A clearer start for learners."
          }
        }
      })
      .expect(200);

    expect(updateResponse.body.errors).toBeUndefined();
    expect(updateResponse.body.data.updateSection).toMatchObject({
      title: "Updated introduction",
      description: "A clearer start for learners.",
      order: 2
    });

    const deleteResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation DeleteSection($id: ID!) {
            deleteSection(id: $id) {
              success
              message
            }
          }
        `,
        variables: {
          id: introSection._id
        }
      })
      .expect(200);

    expect(deleteResponse.body.errors).toBeUndefined();
    expect(deleteResponse.body.data.deleteSection.success).toBe(true);

    const remainingSections = await SectionModel.find({ course_id: draftCourse._id }).sort({
      order: 1
    });
    expect(remainingSections).toHaveLength(1);
    expect(remainingSections[0]).toMatchObject({
      title: "Practice",
      order: 1
    });
  });

  it("creates video, flashcard and article lessons, recomputing course totals", async () => {
    const { draftCourse } = await seedUsersAndCourse();
    const instructorAgent = await loginAs(app, "instructor.alpha.s3@example.test");
    const section = await createSectionViaApi(instructorAgent, {
      course_id: String(draftCourse._id),
      title: "Core Lessons"
    });

    const videoLesson = await createLessonViaApi(instructorAgent, {
      section_id: section._id,
      title: "Welcome video",
      type: "video",
      duration_min: 4,
      content: {
        video_url: "https://example.com/welcome.mp4",
        duration_seconds: 240,
        transcript: "Welcome to Sprint 3 content."
      }
    });
    const flashcardLesson = await createLessonViaApi(instructorAgent, {
      section_id: section._id,
      title: "Key concepts",
      type: "flashcard",
      duration_min: 6,
      content: {
        cards: [
          {
            front: "What is a section?",
            back: "A group of lessons."
          },
          {
            front: "What is a lesson?",
            back: "A microlearning content unit."
          }
        ]
      }
    });
    const articleLesson = await createLessonViaApi(instructorAgent, {
      section_id: section._id,
      title: "Article deep dive",
      type: "article",
      duration_min: 5,
      content: {
        body: "This article body is intentionally longer than one hundred characters so the Sprint 3 article validation can pass cleanly.",
        reading_time_min: 5
      }
    });

    expect(videoLesson).toMatchObject({
      type: "video",
      order: 1,
      is_free_preview: true
    });
    expect(flashcardLesson.order).toBe(2);
    expect(articleLesson.order).toBe(3);

    const updatedCourse = await CourseModel.findById(draftCourse._id);
    expect(updatedCourse?.total_lessons).toBe(3);
    expect(updatedCourse?.total_duration_min).toBe(15);

    const sectionsResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          query Sections($courseId: ID!) {
            getSectionsByCourse(courseId: $courseId) {
              title
              lesson_count
              lessons {
                ${lessonFields}
              }
            }
          }
        `,
        variables: {
          courseId: String(draftCourse._id)
        }
      })
      .expect(200);

    expect(sectionsResponse.body.errors).toBeUndefined();
    expect(sectionsResponse.body.data.getSectionsByCourse[0]).toMatchObject({
      title: "Core Lessons",
      lesson_count: 3
    });
    expect(sectionsResponse.body.data.getSectionsByCourse[0].lessons).toHaveLength(3);
    expect(sectionsResponse.body.data.getSectionsByCourse[0].lessons[0].content).toMatchObject({
      __typename: "VideoContent",
      video_url: "https://example.com/welcome.mp4"
    });
  });

  it("rejects invalid lesson content by lesson type", async () => {
    const { draftCourse } = await seedUsersAndCourse();
    const instructorAgent = await loginAs(app, "instructor.alpha.s3@example.test");
    const section = await createSectionViaApi(instructorAgent, {
      course_id: String(draftCourse._id),
      title: "Invalid Content"
    });

    const invalidVideoResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation CreateLesson($input: CreateLessonInput!) {
            createLesson(input: $input) {
              _id
            }
          }
        `,
        variables: {
          input: {
            section_id: section._id,
            title: "Broken video",
            type: "video",
            content: {
              duration_seconds: 60
            }
          }
        }
      })
      .expect(200);

    expect(invalidVideoResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "content.video_url"
    });

    const invalidFlashcardResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation CreateLesson($input: CreateLessonInput!) {
            createLesson(input: $input) {
              _id
            }
          }
        `,
        variables: {
          input: {
            section_id: section._id,
            title: "One card",
            type: "flashcard",
            content: {
              cards: [
                {
                  front: "Only one",
                  back: "Invalid"
                }
              ]
            }
          }
        }
      })
      .expect(200);

    expect(invalidFlashcardResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "content.cards"
    });

    const invalidArticleResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation CreateLesson($input: CreateLessonInput!) {
            createLesson(input: $input) {
              _id
            }
          }
        `,
        variables: {
          input: {
            section_id: section._id,
            title: "Unsafe article",
            type: "article",
            content: {
              body: "<script>alert('xss')</script> This body is long enough to pass the length check but must fail the unsafe HTML validation rule."
            }
          }
        }
      })
      .expect(200);

    expect(invalidArticleResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "content.body"
    });
  });

  it("rejects cross-owner content updates and invalid lesson reorder lists", async () => {
    const { draftCourse } = await seedUsersAndCourse();
    const instructorAgent = await loginAs(app, "instructor.alpha.s3@example.test");
    const otherInstructorAgent = await loginAs(app, "instructor.beta.s3@example.test");
    const section = await createSectionViaApi(instructorAgent, {
      course_id: String(draftCourse._id),
      title: "Owner Section"
    });
    const lessonA = await createLessonViaApi(instructorAgent, {
      section_id: section._id,
      title: "Lesson A",
      type: "video",
      content: {
        video_url: "https://example.com/a.mp4",
        duration_seconds: 60
      }
    });
    const lessonB = await createLessonViaApi(instructorAgent, {
      section_id: section._id,
      title: "Lesson B",
      type: "video",
      content: {
        video_url: "https://example.com/b.mp4",
        duration_seconds: 90
      }
    });

    const forbiddenResponse = await otherInstructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation UpdateSection($id: ID!, $input: UpdateSectionInput!) {
            updateSection(id: $id, input: $input) {
              _id
            }
          }
        `,
        variables: {
          id: section._id,
          input: {
            title: "Wrong owner update"
          }
        }
      })
      .expect(200);

    expect(forbiddenResponse.body.errors[0].extensions.code).toBe("FORBIDDEN");

    const invalidReorderResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation ReorderLessons($sectionId: ID!, $lessonIds: [ID!]!) {
            reorderLessons(sectionId: $sectionId, lessonIds: $lessonIds) {
              _id
            }
          }
        `,
        variables: {
          sectionId: section._id,
          lessonIds: [lessonB._id]
        }
      })
      .expect(200);

    expect(invalidReorderResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "lessonIds"
    });

    const reorderResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation ReorderLessons($sectionId: ID!, $lessonIds: [ID!]!) {
            reorderLessons(sectionId: $sectionId, lessonIds: $lessonIds) {
              title
              order
            }
          }
        `,
        variables: {
          sectionId: section._id,
          lessonIds: [lessonB._id, lessonA._id]
        }
      })
      .expect(200);

    expect(reorderResponse.body.errors).toBeUndefined();
    expect(reorderResponse.body.data.reorderLessons).toEqual([
      expect.objectContaining({
        title: "Lesson B",
        order: 1
      }),
      expect.objectContaining({
        title: "Lesson A",
        order: 2
      })
    ]);
  });

  it("publishes a valid content tree and exposes public outline without leaking locked lesson content", async () => {
    const { draftCourse } = await seedUsersAndCourse();
    const instructorAgent = await loginAs(app, "instructor.alpha.s3@example.test");
    const introSection = await createSectionViaApi(instructorAgent, {
      course_id: String(draftCourse._id),
      title: "Introduction"
    });
    const practiceSection = await createSectionViaApi(instructorAgent, {
      course_id: String(draftCourse._id),
      title: "Practice"
    });
    const previewLesson = await createLessonViaApi(instructorAgent, {
      section_id: introSection._id,
      title: "Preview video",
      type: "video",
      duration_min: 4,
      content: {
        video_url: "https://example.com/preview.mp4",
        duration_seconds: 240
      }
    });
    await createLessonViaApi(instructorAgent, {
      section_id: practiceSection._id,
      title: "Locked article",
      type: "article",
      duration_min: 7,
      is_free_preview: false,
      content: {
        body: "This article is long enough to pass validation and should remain locked for public users until enrollment is implemented.",
        reading_time_min: 7
      }
    });

    const publishResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation PublishCourse($id: ID!) {
            publishCourse(id: $id) {
              _id
              status
              total_lessons
              total_duration_min
              sections {
                title
                lessons {
                  title
                  type
                }
              }
            }
          }
        `,
        variables: {
          id: String(draftCourse._id)
        }
      })
      .expect(200);

    expect(publishResponse.body.errors).toBeUndefined();
    expect(publishResponse.body.data.publishCourse).toMatchObject({
      status: "published",
      total_lessons: 2,
      total_duration_min: 11
    });
    expect(publishResponse.body.data.publishCourse.sections).toHaveLength(2);

    const publicDetailResponse = await request(app)
      .post("/graphql")
      .send({
        query: `
          query PublicCourse($id: ID!) {
            getCourseById(id: $id) {
              status
              sections {
                title
                order
                lessons {
                  title
                  is_free_preview
                  content {
                    __typename
                    ... on VideoContent {
                      video_url
                    }
                    ... on ArticleContent {
                      body
                    }
                  }
                }
              }
            }
          }
        `,
        variables: {
          id: String(draftCourse._id)
        }
      })
      .expect(200);

    expect(publicDetailResponse.body.errors).toBeUndefined();
    const publicLessons = publicDetailResponse.body.data.getCourseById.sections.flatMap(
      (section: { lessons: unknown[] }) => section.lessons
    );
    expect(publicLessons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: "Preview video",
          is_free_preview: true,
          content: {
            __typename: "VideoContent",
            video_url: "https://example.com/preview.mp4"
          }
        }),
        expect.objectContaining({
          title: "Locked article",
          is_free_preview: false,
          content: null
        })
      ])
    );

    const previewResponse = await request(app)
      .post("/graphql")
      .send({
        query: `
          query Preview($lessonId: ID!) {
            getFreePreviewLesson(lessonId: $lessonId) {
              title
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
          lessonId: previewLesson._id
        }
      })
      .expect(200);

    expect(previewResponse.body.errors).toBeUndefined();
    expect(previewResponse.body.data.getFreePreviewLesson.content).toMatchObject({
      __typename: "VideoContent",
      video_url: "https://example.com/preview.mp4"
    });
  });

  it("keeps publish blocked for empty sections and blocks deleting published lessons", async () => {
    const { draftCourse } = await seedUsersAndCourse();
    const instructorAgent = await loginAs(app, "instructor.alpha.s3@example.test");
    const emptySection = await createSectionViaApi(instructorAgent, {
      course_id: String(draftCourse._id),
      title: "Empty Section"
    });

    const blockedPublishResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation PublishCourse($id: ID!) {
            publishCourse(id: $id) {
              _id
            }
          }
        `,
        variables: {
          id: String(draftCourse._id)
        }
      })
      .expect(200);

    expect(blockedPublishResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "lessons",
      domainCode: "COURSE_SECTION_WITHOUT_LESSON"
    });

    const lesson = await createLessonViaApi(instructorAgent, {
      section_id: emptySection._id,
      title: "Publishable video",
      type: "video",
      content: {
        video_url: "https://example.com/publishable.mp4",
        duration_seconds: 60
      }
    });

    await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation PublishCourse($id: ID!) {
            publishCourse(id: $id) {
              status
            }
          }
        `,
        variables: {
          id: String(draftCourse._id)
        }
      })
      .expect(200);

    const deletePublishedLessonResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation DeleteLesson($id: ID!) {
            deleteLesson(id: $id) {
              success
            }
          }
        `,
        variables: {
          id: lesson._id
        }
      })
      .expect(200);

    expect(deletePublishedLessonResponse.body.errors[0].extensions).toMatchObject({
      code: "CONFLICT",
      field: "lesson",
      domainCode: "LESSON_DELETE_PUBLISHED_COURSE"
    });

    const deletePublishedSectionResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation DeleteSection($id: ID!) {
            deleteSection(id: $id) {
              success
            }
          }
        `,
        variables: {
          id: emptySection._id
        }
      })
      .expect(200);

    expect(deletePublishedSectionResponse.body.errors[0].extensions).toMatchObject({
      code: "CONFLICT",
      field: "section",
      domainCode: "SECTION_DELETE_PUBLISHED_COURSE"
    });
  });
});
