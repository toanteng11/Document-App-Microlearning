import request from "supertest";
import { Types } from "mongoose";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app/createApp";
import { CourseModel } from "../../src/models/Course.model";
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

const courseCardFields = `
  _id
  title
  description
  price
  level
  category
  tags
  status
  total_lessons
  total_duration_min
  enrollment_count
  instructor {
    _id
    full_name
    email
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

async function seedBaseCourses() {
  const instructorA = await createUser({
    fullName: "Instructor Alpha",
    email: "instructor.alpha@example.test",
    roles: ["instructor"]
  });
  const instructorB = await createUser({
    fullName: "Instructor Beta",
    email: "instructor.beta@example.test",
    roles: ["instructor"]
  });
  const learner = await createUser({
    fullName: "Learner One",
    email: "learner.one@example.test",
    roles: ["learner"]
  });

  const publishedFreeCourse = await CourseModel.create({
    title: "React Microlearning Path",
    description: "Learn React step by step with short focused lessons.",
    instructor_id: instructorA._id,
    price: 0,
    level: "beginner",
    category: "technology",
    tags: ["react", "frontend"],
    status: "published",
    total_lessons: 6,
    total_duration_min: 48,
    enrollment_count: 12
  });
  const publishedPaidCourse = await CourseModel.create({
    title: "Business Writing Essentials",
    description: "Improve professional writing using concise daily lessons.",
    instructor_id: instructorB._id,
    price: 299000,
    level: "intermediate",
    category: "business",
    tags: ["writing", "communication"],
    status: "published",
    total_lessons: 8,
    total_duration_min: 64,
    enrollment_count: 5
  });
  const draftCourse = await CourseModel.create({
    title: "React Internal Draft Course",
    description: "Private draft course that must not appear publicly.",
    instructor_id: instructorA._id,
    price: 199000,
    level: "advanced",
    category: "technology",
    tags: ["react", "draft"],
    status: "draft"
  });
  const archivedCourse = await CourseModel.create({
    title: "Archived Design Course",
    description: "Archived course that must not appear in catalog.",
    instructor_id: instructorA._id,
    price: 0,
    level: "beginner",
    category: "design",
    tags: ["design"],
    status: "archived"
  });

  return {
    instructorA,
    instructorB,
    learner,
    publishedFreeCourse,
    publishedPaidCourse,
    draftCourse,
    archivedCourse
  };
}

function indexKeys() {
  return CourseModel.schema.indexes().map(([fields]) => fields);
}

describe("Course Catalog/Authoring GraphQL", () => {
  let app: Awaited<ReturnType<typeof createApp>>;

  beforeAll(async () => {
    await startMemoryDatabase();
    app = await createApp();
    await CourseModel.syncIndexes();
  });

  beforeEach(async () => {
    await clearMemoryDatabase();
  });

  afterAll(async () => {
    await stopMemoryDatabase();
  });

  it("defines the Sprint 2 Course model indexes from the BA database plan", () => {
    expect(indexKeys()).toEqual(
      expect.arrayContaining([
        { status: 1, category: 1, level: 1, created_at: -1 },
        { instructor_id: 1, status: 1, updated_at: -1 },
        { title: "text", description: "text", tags: "text" },
        { status: 1, price: 1, created_at: -1 },
        { created_at: -1 }
      ])
    );
  });

  it("returns only published courses in the public catalog with filters and pagination", async () => {
    await seedBaseCourses();

    const response = await request(app)
      .post("/graphql")
      .send({
        query: `
          query PublishedCourses($filter: CourseFilterInput, $pagination: PaginationInput) {
            getPublishedCourses(filter: $filter, pagination: $pagination) {
              courses {
                ${courseCardFields}
              }
              pagination {
                total
                page
                limit
                totalPages
                hasNextPage
                hasPrevPage
              }
            }
          }
        `,
        variables: {
          filter: {
            category: "technology",
            level: "beginner",
            priceType: "free"
          },
          pagination: {
            page: 1,
            limit: 10
          }
        }
      })
      .expect(200);

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.getPublishedCourses.pagination).toMatchObject({
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false
    });
    expect(response.body.data.getPublishedCourses.courses).toHaveLength(1);
    expect(response.body.data.getPublishedCourses.courses[0]).toMatchObject({
      title: "React Microlearning Path",
      price: 0,
      status: "published",
      instructor: {
        full_name: "Instructor Alpha"
      }
    });
  });

  it("searches published courses without leaking matching draft or archived courses", async () => {
    await seedBaseCourses();

    const response = await request(app)
      .post("/graphql")
      .send({
        query: `
          query SearchCourses($keyword: String!) {
            searchCourses(keyword: $keyword) {
              courses {
                _id
                title
                status
              }
              pagination {
                total
              }
            }
          }
        `,
        variables: {
          keyword: "React"
        }
      })
      .expect(200);

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.searchCourses.pagination.total).toBe(1);
    expect(response.body.data.searchCourses.courses).toEqual([
      expect.objectContaining({
        title: "React Microlearning Path",
        status: "published"
      })
    ]);
  });

  it("rejects course search keywords longer than the BA validation limit", async () => {
    await seedBaseCourses();

    const response = await request(app)
      .post("/graphql")
      .send({
        query: `
          query SearchCourses($keyword: String!) {
            searchCourses(keyword: $keyword) {
              courses {
                _id
              }
            }
          }
        `,
        variables: {
          keyword: "x".repeat(101)
        }
      })
      .expect(200);

    expect(response.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "search"
    });
  });

  it("hides draft course detail from public users but allows the owner instructor to view it", async () => {
    const { draftCourse } = await seedBaseCourses();

    const publicResponse = await request(app)
      .post("/graphql")
      .send({
        query: `
          query CourseDetail($id: ID!) {
            getCourseById(id: $id) {
              _id
              title
              status
            }
          }
        `,
        variables: {
          id: String(draftCourse._id)
        }
      })
      .expect(200);

    expect(publicResponse.body.errors[0].extensions.code).toBe("NOT_FOUND");

    const ownerAgent = await loginAs(app, "instructor.alpha@example.test");
    const ownerResponse = await ownerAgent
      .post("/graphql")
      .send({
        query: `
          query CourseDetail($id: ID!) {
            getCourseById(id: $id) {
              _id
              title
              status
              sections {
                _id
              }
            }
          }
        `,
        variables: {
          id: String(draftCourse._id)
        }
      })
      .expect(200);

    expect(ownerResponse.body.errors).toBeUndefined();
    expect(ownerResponse.body.data.getCourseById).toMatchObject({
      title: "React Internal Draft Course",
      status: "draft",
      sections: []
    });
  });

  it("returns only current instructor courses from getMyCourses", async () => {
    await seedBaseCourses();
    const ownerAgent = await loginAs(app, "instructor.alpha@example.test");

    const response = await ownerAgent
      .post("/graphql")
      .send({
        query: `
          query MyDraftCourses($status: CourseStatus, $pagination: PaginationInput) {
            getMyCourses(status: $status, pagination: $pagination) {
              courses {
                _id
                title
                status
                instructor {
                  email
                }
              }
              pagination {
                total
              }
            }
          }
        `,
        variables: {
          status: "draft",
          pagination: {
            page: 1,
            limit: 10
          }
        }
      })
      .expect(200);

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.getMyCourses.pagination.total).toBe(1);
    expect(response.body.data.getMyCourses.courses).toEqual([
      expect.objectContaining({
        title: "React Internal Draft Course",
        status: "draft",
        instructor: {
          email: "instructor.alpha@example.test"
        }
      })
    ]);
  });

  it("allows an instructor to create a draft course owned by them", async () => {
    await seedBaseCourses();
    const instructorAgent = await loginAs(app, "instructor.alpha@example.test");

    const response = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation CreateCourse($input: CreateCourseInput!) {
            createCourse(input: $input) {
              _id
              title
              status
              price
              tags
              thumbnail_url
              total_lessons
              instructor {
                email
              }
            }
          }
        `,
        variables: {
          input: {
            title: "Data Science Basics",
            description: "A practical beginner friendly data science micro course.",
            level: "beginner",
            category: "data_science",
            price: 0,
            tags: ["Data", "DATA", "analytics"],
            thumbnail_url: "https://example.com/data-science-basics.png"
          }
        }
      })
      .expect(200);

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.createCourse).toMatchObject({
      title: "Data Science Basics",
      status: "draft",
      price: 0,
      tags: ["data", "analytics"],
      thumbnail_url: "https://example.com/data-science-basics.png",
      total_lessons: 0,
      instructor: {
        email: "instructor.alpha@example.test"
      }
    });
  });

  it("rejects learner course creation and invalid course payloads with field-aware errors", async () => {
    await seedBaseCourses();
    const learnerAgent = await loginAs(app, "learner.one@example.test");

    const forbiddenResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation CreateCourse($input: CreateCourseInput!) {
            createCourse(input: $input) {
              _id
            }
          }
        `,
        variables: {
          input: {
            title: "Short Course Title",
            description: "This description is valid enough for the service.",
            level: "beginner",
            category: "technology",
            price: 0
          }
        }
      })
      .expect(200);

    expect(forbiddenResponse.body.errors[0].extensions.code).toBe("FORBIDDEN");

    const instructorAgent = await loginAs(app, "instructor.alpha@example.test");
    const invalidResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation CreateCourse($input: CreateCourseInput!) {
            createCourse(input: $input) {
              _id
            }
          }
        `,
        variables: {
          input: {
            title: "Too short",
            description: "This description is valid enough for the service.",
            level: "beginner",
            category: "technology",
            price: -1
          }
        }
      })
      .expect(200);

    expect(invalidResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "title"
    });

    const invalidTagResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation CreateCourse($input: CreateCourseInput!) {
            createCourse(input: $input) {
              _id
            }
          }
        `,
        variables: {
          input: {
            title: "Valid Course Title",
            description: "This description is valid enough for the service.",
            level: "beginner",
            category: "technology",
            price: 0,
            tags: ["x".repeat(31)]
          }
        }
      })
      .expect(200);

    expect(invalidTagResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "tags"
    });
  });

  it("allows owner updates and rejects cross-instructor updates", async () => {
    const { draftCourse, publishedPaidCourse } = await seedBaseCourses();
    const instructorAgent = await loginAs(app, "instructor.alpha@example.test");

    const updateResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation UpdateCourse($id: ID!, $input: UpdateCourseInput!) {
            updateCourse(id: $id, input: $input) {
              _id
              title
              price
              thumbnail_url
              status
            }
          }
        `,
        variables: {
          id: String(draftCourse._id),
          input: {
            title: "React Microlearning Updated",
            description: "Updated course description with enough useful detail.",
            price: 99000,
            thumbnail_url: "https://example.com/course.png"
          }
        }
      })
      .expect(200);

    expect(updateResponse.body.errors).toBeUndefined();
    expect(updateResponse.body.data.updateCourse).toMatchObject({
      title: "React Microlearning Updated",
      price: 99000,
      thumbnail_url: "https://example.com/course.png",
      status: "draft"
    });

    const forbiddenResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation UpdateCourse($id: ID!, $input: UpdateCourseInput!) {
            updateCourse(id: $id, input: $input) {
              _id
            }
          }
        `,
        variables: {
          id: String(publishedPaidCourse._id),
          input: {
            title: "Trying To Edit Other Instructor Course"
          }
        }
      })
      .expect(200);

    expect(forbiddenResponse.body.errors[0].extensions.code).toBe("FORBIDDEN");
  });

  it("blocks publishing a course without sections and hides archived courses from public APIs", async () => {
    const { draftCourse, publishedFreeCourse } = await seedBaseCourses();
    const instructorAgent = await loginAs(app, "instructor.alpha@example.test");

    const publishResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation PublishCourse($id: ID!) {
            publishCourse(id: $id) {
              _id
              status
            }
          }
        `,
        variables: {
          id: String(draftCourse._id)
        }
      })
      .expect(200);

    expect(publishResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "sections",
      domainCode: "COURSE_MISSING_SECTIONS"
    });

    await CourseModel.db.collection("sections").insertOne({
      _id: new Types.ObjectId(),
      course_id: draftCourse._id,
      title: "Getting started",
      order: 1
    });

    const emptySectionPublishResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation PublishCourse($id: ID!) {
            publishCourse(id: $id) {
              _id
              status
            }
          }
        `,
        variables: {
          id: String(draftCourse._id)
        }
      })
      .expect(200);

    expect(emptySectionPublishResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "lessons",
      domainCode: "COURSE_SECTION_WITHOUT_LESSON"
    });

    const archiveResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation ArchiveCourse($id: ID!) {
            archiveCourse(id: $id) {
              _id
              status
            }
          }
        `,
        variables: {
          id: String(publishedFreeCourse._id)
        }
      })
      .expect(200);

    expect(archiveResponse.body.errors).toBeUndefined();
    expect(archiveResponse.body.data.archiveCourse.status).toBe("archived");

    const publicResponse = await request(app)
      .post("/graphql")
      .send({
        query: `
          query CourseDetail($id: ID!) {
            getCourseById(id: $id) {
              _id
              status
            }
          }
        `,
        variables: {
          id: String(publishedFreeCourse._id)
        }
      })
      .expect(200);

    expect(publicResponse.body.errors[0].extensions.code).toBe("NOT_FOUND");
  });
});
