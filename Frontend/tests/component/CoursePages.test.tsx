import { MockedProvider } from "@apollo/client/testing/react";
import type { MockedResponse } from "@apollo/client/testing";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GraphQLError } from "graphql";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "../../src/features/auth/auth-context";
import type { AuthUser } from "../../src/features/auth/auth.types";
import type { Course } from "../../src/features/catalog/course.types";
import { CourseFilterBar } from "../../src/features/catalog/components/CourseFilterBar";
import {
  CREATE_COURSE_MUTATION,
  UPDATE_COURSE_MUTATION
} from "../../src/graphql/mutations/courses";
import {
  GET_COURSE_DETAIL_QUERY,
  GET_MY_COURSES_QUERY,
  GET_PUBLISHED_COURSES_QUERY
} from "../../src/graphql/queries/courses";
import { CourseDetailPage } from "../../src/routes/CourseDetailPage";
import { CoursesPage } from "../../src/routes/CoursesPage";
import { InstructorCourseContentPage } from "../../src/routes/InstructorCourseContentPage";
import { InstructorCourseCreatePage } from "../../src/routes/InstructorCourseCreatePage";
import { InstructorCourseEditPage } from "../../src/routes/InstructorCourseEditPage";
import { InstructorCoursesPage } from "../../src/routes/InstructorCoursesPage";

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

  it("renders empty catalog state and clear action", async () => {
    renderWithProviders(<CoursesPage />, {
      initialEntries: ["/courses?search=unknown"],
      mocks: [
        {
          request: {
            query: GET_PUBLISHED_COURSES_QUERY,
            variables: {
              filter: {
                search: "unknown",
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
                courses: [],
                pagination: {
                  __typename: "PaginationInfo",
                  total: 0,
                  page: 1,
                  limit: 12,
                  totalPages: 0,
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
      await screen.findByRole("heading", { name: "No courses match the current filters" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();
  });

  it("updates catalog query variables when filters change", async () => {
    const designCourse = {
      ...publishedCourse,
      _id: "course_design",
      title: "Design Thinking Sprint",
      category: "design" as const
    };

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
        },
        {
          request: {
            query: GET_PUBLISHED_COURSES_QUERY,
            variables: {
              filter: {
                search: null,
                category: "design",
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
                courses: [designCourse],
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

    await userEvent.selectOptions(screen.getByLabelText("Category"), "design");

    expect(
      await screen.findByRole("heading", { name: "Design Thinking Sprint" })
    ).toBeInTheDocument();
  });

  it("debounces search filter changes before committing to query state", async () => {
    vi.useFakeTimers();
    try {
      const handleChange = vi.fn();

      render(
        <CourseFilterBar
          value={{
            search: "",
            category: "",
            level: "",
            priceType: "all"
          }}
          onChange={handleChange}
          onSubmit={vi.fn()}
          onClear={vi.fn()}
        />
      );

      fireEvent.change(screen.getByLabelText("Search"), {
        target: {
          value: "react"
        }
      });

      expect(handleChange).not.toHaveBeenCalled();

      act(() => {
        vi.advanceTimersByTime(399);
      });
      expect(handleChange).not.toHaveBeenCalled();

      act(() => {
        vi.advanceTimersByTime(1);
      });

      expect(handleChange).toHaveBeenCalledTimes(1);
      expect(handleChange).toHaveBeenCalledWith({
        search: "react",
        category: "",
        level: "",
        priceType: "all"
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it("clears draft search immediately before debounce commits", () => {
    const handleClear = vi.fn();

    render(
      <CourseFilterBar
        value={{
          search: "",
          category: "",
          level: "",
          priceType: "all"
        }}
        onChange={vi.fn()}
        onSubmit={vi.fn()}
        onClear={handleClear}
      />
    );

    const searchInput = screen.getByLabelText("Search");

    fireEvent.change(searchInput, {
      target: {
        value: "react"
      }
    });
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));

    expect(searchInput).toHaveValue("");
    expect(handleClear).toHaveBeenCalledTimes(1);
  });

  it("renders course detail and shows owner course actions", async () => {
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
                getCourseById: {
                  ...publishedCourse,
                  status: "draft"
                }
              }
            }
          }
        ]
      }
    );

    expect(
      await screen.findByRole("heading", { name: "React Microlearning Basics" })
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "View-only for this account" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Edit course" })).toHaveAttribute(
      "href",
      "/instructor/courses/course_1/edit"
    );
  });

  it("renders instructor course list with status filter", async () => {
    renderWithProviders(
      <Routes>
        <Route path="/instructor/courses" element={<InstructorCoursesPage />} />
      </Routes>,
      {
        initialEntries: ["/instructor/courses?status=draft"],
        auth: instructorAuth,
        mocks: [
          {
            request: {
              query: GET_MY_COURSES_QUERY,
              variables: {
                status: "draft",
                pagination: {
                  page: 1,
                  limit: 50
                }
              }
            },
            result: {
              data: {
                getMyCourses: {
                  __typename: "CourseListResult",
                  courses: [
                    {
                      ...publishedCourse,
                      status: "draft"
                    }
                  ],
                  pagination: {
                    __typename: "PaginationInfo",
                    total: 1,
                    page: 1,
                    limit: 50,
                    totalPages: 1,
                    hasNextPage: false,
                    hasPrevPage: false
                  }
                }
              }
            }
          }
        ]
      }
    );

    expect(await screen.findByRole("heading", { name: "My courses" })).toBeInTheDocument();
    expect(screen.getByText("React Microlearning Basics")).toBeInTheDocument();
    expect(screen.getAllByText("Draft").length).toBeGreaterThan(0);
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

  it("blocks course creation when a tag exceeds the BA validation limit", async () => {
    const user = userEvent.setup();

    renderWithProviders(<InstructorCourseCreatePage />, {
      initialEntries: ["/instructor/courses/new"],
      auth: instructorAuth
    });

    await user.type(screen.getByLabelText("Title"), "Data Science Basics");
    await user.type(
      screen.getByLabelText("Description"),
      "A practical beginner friendly data science micro course."
    );
    await user.type(screen.getByLabelText("Tags"), "this-tag-is-longer-than-thirty-characters");
    await user.click(screen.getByRole("button", { name: "Save draft" }));

    expect(await screen.findByText("Each tag must be 30 characters or fewer.")).toBeInTheDocument();
  });

  it("maps edit course backend field errors into the form", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <Routes>
        <Route path="/instructor/courses/:courseId/edit" element={<InstructorCourseEditPage />} />
      </Routes>,
      {
        initialEntries: ["/instructor/courses/course_1/edit"],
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
              query: UPDATE_COURSE_MUTATION,
              variables: {
                id: "course_1",
                input: {
                  title: "Backend Rejected Title",
                  description: "A focused React course built from short lessons.",
                  level: "beginner",
                  category: "technology",
                  price: 0,
                  tags: ["react"],
                  thumbnail_url: null,
                  is_free_preview: true
                }
              }
            },
            result: {
              errors: [
                new GraphQLError("Title is already used by another draft", {
                  extensions: {
                    code: "BAD_USER_INPUT",
                    field: "title"
                  }
                })
              ]
            }
          }
        ]
      }
    );

    expect(
      await screen.findByRole("heading", { name: "React Microlearning Basics" })
    ).toBeInTheDocument();

    await user.clear(screen.getByLabelText("Title"));
    await user.type(screen.getByLabelText("Title"), "Backend Rejected Title");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("Title is already used by another draft")).toBeInTheDocument();
  });

  it("blocks publishing locally when a course has no sections", async () => {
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
                getCourseById: {
                  ...publishedCourse,
                  status: "draft"
                }
              }
            }
          }
        ]
      }
    );

    expect(await screen.findByRole("heading", { name: "Ready to publish?" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Publish course" }));

    expect(
      await screen.findByText("Add at least one section before publishing.")
    ).toBeInTheDocument();
    expect(screen.getByText("At least one section exists")).toBeInTheDocument();
  });
});
