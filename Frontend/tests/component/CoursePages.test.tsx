import { MockedProvider } from "@apollo/client/testing/react";
import type { MockedResponse } from "@apollo/client/testing";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GraphQLError } from "graphql";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "../../src/features/auth/auth-context";
import type { AuthUser } from "../../src/features/auth/auth.types";
import type { Course } from "../../src/features/catalog/course.types";
import {
  CREATE_COURSE_MUTATION,
  PUBLISH_COURSE_MUTATION
} from "../../src/graphql/mutations/courses";
import {
  GET_COURSE_DETAIL_QUERY,
  GET_PUBLISHED_COURSES_QUERY
} from "../../src/graphql/queries/courses";
import { CourseDetailPage } from "../../src/routes/CourseDetailPage";
import { CoursesPage } from "../../src/routes/CoursesPage";
import { InstructorCourseContentPage } from "../../src/routes/InstructorCourseContentPage";
import { InstructorCourseCreatePage } from "../../src/routes/InstructorCourseCreatePage";

const instructorUser: AuthUser = {
  _id: "user_instructor",
  full_name: "Instructor One",
  email: "instructor@example.test",
  avatar_url: null,
  roles: ["instructor"],
  is_active: true
};

const anonymousAuth: AuthContextValue = {
  status: "anonymous",
  user: null,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  refreshSession: vi.fn(),
  refetchMe: vi.fn()
};

const instructorAuth: AuthContextValue = {
  ...anonymousAuth,
  status: "authenticated",
  user: instructorUser
};

const publishedCourse: Course & { __typename: "Course" } = {
  __typename: "Course",
  _id: "course_1",
  title: "React Microlearning Basics",
  description: "A focused React course built from short lessons.",
  thumbnail_url: null,
  price: 0,
  level: "beginner",
  category: "technology",
  tags: ["react"],
  status: "published",
  is_free_preview: true,
  total_lessons: 6,
  total_duration_min: 45,
  enrollment_count: 12,
  created_at: "2026-06-24T00:00:00.000Z",
  updated_at: "2026-06-24T00:00:00.000Z",
  instructor: {
    _id: "user_instructor",
    full_name: "Instructor One",
    email: "instructor@example.test",
    avatar_url: null
  },
  sections: []
};

function renderWithProviders(
  ui: React.ReactElement,
  options: {
    mocks?: MockedResponse[];
    auth?: AuthContextValue;
    initialEntries?: string[];
  } = {}
) {
  return render(
    <MockedProvider mocks={options.mocks ?? []}>
      <AuthContext.Provider value={options.auth ?? anonymousAuth}>
        <MemoryRouter initialEntries={options.initialEntries ?? ["/"]}>{ui}</MemoryRouter>
      </AuthContext.Provider>
    </MockedProvider>
  );
}

describe("Sprint 2 Course pages", () => {
  it("renders the public course catalog from getPublishedCourses", async () => {
    renderWithProviders(<CoursesPage />, {
      initialEntries: ["/courses"],
      mocks: [
        {
          request: {
            query: GET_PUBLISHED_COURSES_QUERY,
            variables: {
              filter: {
                search: null,
                category: null,
                level: null,
                priceType: "all"
              },
              pagination: {
                page: 1,
                limit: 12
              }
            }
          },
          result: {
            data: {
              getPublishedCourses: {
                __typename: "CourseListResult",
                courses: [publishedCourse],
                pagination: {
                  __typename: "PaginationInfo",
                  total: 1,
                  page: 1,
                  limit: 12,
                  totalPages: 1,
                  hasNextPage: false,
                  hasPrevPage: false
                }
              }
            }
          }
        }
      ]
    });

    expect(
      await screen.findByRole("heading", { name: "React Microlearning Basics" })
    ).toBeInTheDocument();
    expect(screen.getByText("Instructor One")).toBeInTheDocument();
    expect(screen.getAllByText("Free").length).toBeGreaterThan(0);
  });

  it("renders course detail and keeps enrollment CTA scoped to Sprint 4", async () => {
    renderWithProviders(
      <Routes>
        <Route path="/courses/:courseId" element={<CourseDetailPage />} />
      </Routes>,
      {
        initialEntries: ["/courses/course_1"],
        auth: instructorAuth,
        mocks: [
          {
            request: {
              query: GET_COURSE_DETAIL_QUERY,
              variables: {
                id: "course_1"
              }
            },
            result: {
              data: {
                getCourseById: publishedCourse
              }
            }
          }
        ]
      }
    );

    expect(
      await screen.findByRole("heading", { name: "React Microlearning Basics" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Enroll available in Sprint 4" })).toBeDisabled();
    expect(screen.getByRole("link", { name: "Edit course" })).toHaveAttribute(
      "href",
      "/instructor/courses/course_1/edit"
    );
  });

  it("creates an instructor draft course and redirects to edit", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <Routes>
        <Route path="/instructor/courses/new" element={<InstructorCourseCreatePage />} />
        <Route path="/instructor/courses/:courseId/edit" element={<p>Edit route reached</p>} />
      </Routes>,
      {
        initialEntries: ["/instructor/courses/new"],
        auth: instructorAuth,
        mocks: [
          {
            request: {
              query: CREATE_COURSE_MUTATION,
              variables: {
                input: {
                  title: "Data Science Basics",
                  description: "A practical beginner friendly data science micro course.",
                  level: "beginner",
                  category: "data_science",
                  price: 0,
                  tags: ["data", "analytics"]
                }
              }
            },
            result: {
              data: {
                createCourse: {
                  ...publishedCourse,
                  _id: "course_new",
                  title: "Data Science Basics",
                  description: "A practical beginner friendly data science micro course.",
                  category: "data_science",
                  status: "draft",
                  tags: ["data", "analytics"]
                }
              }
            }
          }
        ]
      }
    );

    await user.type(screen.getByLabelText("Title"), "Data Science Basics");
    await user.type(
      screen.getByLabelText("Description"),
      "A practical beginner friendly data science micro course."
    );
    await user.selectOptions(screen.getByLabelText("Category"), "data_science");
    await user.type(screen.getByLabelText("Tags"), "Data, analytics");
    await user.click(screen.getByRole("button", { name: "Save draft" }));

    expect(await screen.findByText("Edit route reached")).toBeInTheDocument();
  });

  it("maps publishCourse missing section errors into the publish checklist", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <Routes>
        <Route
          path="/instructor/courses/:courseId/content"
          element={<InstructorCourseContentPage />}
        />
      </Routes>,
      {
        initialEntries: ["/instructor/courses/course_1/content"],
        auth: instructorAuth,
        mocks: [
          {
            request: {
              query: GET_COURSE_DETAIL_QUERY,
              variables: {
                id: "course_1"
              }
            },
            result: {
              data: {
                getCourseById: publishedCourse
              }
            }
          },
          {
            request: {
              query: PUBLISH_COURSE_MUTATION,
              variables: {
                id: "course_1"
              }
            },
            result: {
              errors: [
                new GraphQLError("Course needs at least one section before publishing", {
                  extensions: {
                    code: "BAD_USER_INPUT",
                    field: "sections",
                    domainCode: "COURSE_MISSING_SECTIONS"
                  }
                })
              ]
            }
          }
        ]
      }
    );

    expect(await screen.findByRole("heading", { name: "Ready to publish?" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Run publish check" }));

    expect(
      await screen.findByText("Course needs at least one section before publishing")
    ).toBeInTheDocument();
    expect(screen.getByText("At least one section exists")).toBeInTheDocument();
  });
});
