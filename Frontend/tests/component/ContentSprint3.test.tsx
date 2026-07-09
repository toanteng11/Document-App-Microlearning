import { MockedProvider } from "@apollo/client/testing/react";
import type { MockedResponse } from "@apollo/client/testing";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "../../src/features/auth/auth-context";
import type { AuthUser } from "../../src/features/auth/auth.types";
import type { Course } from "../../src/features/catalog/course.types";
import {
  CREATE_LESSON_MUTATION,
  CREATE_SECTION_MUTATION,
  REORDER_SECTIONS_MUTATION
} from "../../src/graphql/mutations/content";
import { PUBLISH_COURSE_MUTATION } from "../../src/graphql/mutations/courses";
import { GET_COURSE_DETAIL_QUERY } from "../../src/graphql/queries/courses";
import { CourseDetailPage } from "../../src/routes/CourseDetailPage";
import { InstructorCourseContentPage } from "../../src/routes/InstructorCourseContentPage";
import { InstructorLessonCreatePage } from "../../src/routes/InstructorLessonCreatePage";

const instructorUser: AuthUser = {
  _id: "user_instructor",
  full_name: "Instructor One",
  email: "instructor@example.test",
  avatar_url: null,
  roles: ["instructor"],
  is_active: true
};

const instructorAuth: AuthContextValue = {
  status: "authenticated",
  user: instructorUser,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  refreshSession: vi.fn(),
  refetchMe: vi.fn()
};

const baseCourse: Course & { __typename: "Course" } = {
  __typename: "Course",
  _id: "course_1",
  title: "React Microlearning Basics",
  description: "A focused React course built from short lessons.",
  thumbnail_url: null,
  price: 0,
  level: "beginner",
  category: "technology",
  tags: ["react"],
  status: "draft",
  is_free_preview: true,
  total_lessons: 2,
  total_duration_min: 11,
  enrollment_count: 0,
  created_at: "2026-06-24T00:00:00.000Z",
  updated_at: "2026-06-24T00:00:00.000Z",
  instructor: {
    _id: "user_instructor",
    full_name: "Instructor One",
    email: "instructor@example.test",
    avatar_url: null
  },
  sections: [
    {
      __typename: "Section",
      _id: "section_1",
      course_id: "course_1",
      title: "Introduction",
      description: "Start here",
      order: 1,
      lesson_count: 1,
      created_at: "2026-06-24T00:00:00.000Z",
      updated_at: "2026-06-24T00:00:00.000Z",
      lessons: [
        {
          __typename: "Lesson",
          _id: "lesson_1",
          section_id: "section_1",
          course_id: "course_1",
          title: "Welcome video",
          type: "video",
          order: 1,
          is_free_preview: true,
          duration_min: 4,
          created_at: "2026-06-24T00:00:00.000Z",
          updated_at: "2026-06-24T00:00:00.000Z",
          content: {
            __typename: "VideoContent",
            video_url: "https://example.com/welcome.mp4",
            thumbnail_url: null,
            duration_seconds: 240,
            transcript: null
          }
        }
      ]
    },
    {
      __typename: "Section",
      _id: "section_2",
      course_id: "course_1",
      title: "Practice",
      description: null,
      order: 2,
      lesson_count: 1,
      created_at: "2026-06-24T00:00:00.000Z",
      updated_at: "2026-06-24T00:00:00.000Z",
      lessons: [
        {
          __typename: "Lesson",
          _id: "lesson_2",
          section_id: "section_2",
          course_id: "course_1",
          title: "Locked article",
          type: "article",
          order: 1,
          is_free_preview: false,
          duration_min: 7,
          created_at: "2026-06-24T00:00:00.000Z",
          updated_at: "2026-06-24T00:00:00.000Z",
          content: null
        }
      ]
    }
  ]
};

function renderWithProviders(
  ui: React.ReactElement,
  options: {
    mocks?: MockedResponse[];
    initialEntries?: string[];
  } = {}
) {
  return render(
    <MockedProvider mocks={options.mocks ?? []}>
      <AuthContext.Provider value={instructorAuth}>
        <MemoryRouter initialEntries={options.initialEntries ?? ["/"]}>{ui}</MemoryRouter>
      </AuthContext.Provider>
    </MockedProvider>
  );
}

describe("Sprint 3 content authoring frontend", () => {
  it("renders the content manager with real sections and lessons", async () => {
    renderWithProviders(
      <Routes>
        <Route
          path="/instructor/courses/:courseId/content"
          element={<InstructorCourseContentPage />}
        />
      </Routes>,
      {
        initialEntries: ["/instructor/courses/course_1/content"],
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
                getCourseById: baseCourse
              }
            }
          }
        ]
      }
    );

    expect(
      await screen.findByRole("heading", { name: "Sections and lessons" })
    ).toBeInTheDocument();
    expect(screen.getByText("Introduction")).toBeInTheDocument();
    expect(screen.getByText("Welcome video")).toBeInTheDocument();
    expect(screen.getByText("Locked article")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Add Video" })[0]).toHaveAttribute(
      "href",
      "/instructor/courses/course_1/sections/section_1/lessons/new/video"
    );
  });

  it("creates a section and sends the Sprint 3 mutation variables", async () => {
    const user = userEvent.setup();
    const courseAfterCreate = {
      ...baseCourse,
      sections: [
        ...(baseCourse.sections ?? []),
        {
          __typename: "Section",
          _id: "section_3",
          course_id: "course_1",
          title: "Deep dive",
          description: null,
          order: 3,
          lesson_count: 0,
          created_at: "2026-06-24T00:00:00.000Z",
          updated_at: "2026-06-24T00:00:00.000Z",
          lessons: []
        }
      ]
    };

    renderWithProviders(
      <Routes>
        <Route
          path="/instructor/courses/:courseId/content"
          element={<InstructorCourseContentPage />}
        />
      </Routes>,
      {
        initialEntries: ["/instructor/courses/course_1/content"],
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
                getCourseById: baseCourse
              }
            }
          },
          {
            request: {
              query: CREATE_SECTION_MUTATION,
              variables: {
                input: {
                  course_id: "course_1",
                  title: "Deep dive",
                  description: null
                }
              }
            },
            result: {
              data: {
                createSection: courseAfterCreate.sections?.[2]
              }
            }
          },
          {
            request: {
              query: GET_COURSE_DETAIL_QUERY,
              variables: {
                id: "course_1"
              }
            },
            result: {
              data: {
                getCourseById: courseAfterCreate
              }
            }
          }
        ]
      }
    );

    await screen.findByRole("heading", { name: "Sections and lessons" });
    await user.type(screen.getByLabelText("Section title"), "Deep dive");
    await user.click(screen.getByRole("button", { name: "Add section" }));

    expect(await screen.findByText("Section added")).toBeInTheDocument();
  });

  it("reorders sections using the full ordered section ID list", async () => {
    const user = userEvent.setup();
    const reorderedCourse = {
      ...baseCourse,
      sections: [
        {
          ...(baseCourse.sections ?? [])[1],
          order: 1
        },
        {
          ...(baseCourse.sections ?? [])[0],
          order: 2
        }
      ]
    };

    renderWithProviders(
      <Routes>
        <Route
          path="/instructor/courses/:courseId/content"
          element={<InstructorCourseContentPage />}
        />
      </Routes>,
      {
        initialEntries: ["/instructor/courses/course_1/content"],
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
                getCourseById: baseCourse
              }
            }
          },
          {
            request: {
              query: REORDER_SECTIONS_MUTATION,
              variables: {
                courseId: "course_1",
                sectionIds: ["section_2", "section_1"]
              }
            },
            result: {
              data: {
                reorderSections: reorderedCourse.sections
              }
            }
          },
          {
            request: {
              query: GET_COURSE_DETAIL_QUERY,
              variables: {
                id: "course_1"
              }
            },
            result: {
              data: {
                getCourseById: reorderedCourse
              }
            }
          }
        ]
      }
    );

    await screen.findByText("Practice");
    await user.click(screen.getByRole("button", { name: "Move section Practice up" }));

    expect(await screen.findByText("Sections reordered")).toBeInTheDocument();
    expect(screen.getByText("Practice")).toBeInTheDocument();
  });

  it("publishes a valid content tree and shows the success state", async () => {
    const user = userEvent.setup();
    const publishedCourse = {
      ...baseCourse,
      status: "published" as const
    };

    renderWithProviders(
      <Routes>
        <Route
          path="/instructor/courses/:courseId/content"
          element={<InstructorCourseContentPage />}
        />
      </Routes>,
      {
        initialEntries: ["/instructor/courses/course_1/content"],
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
                getCourseById: baseCourse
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
              data: {
                publishCourse: publishedCourse
              }
            }
          },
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

    await screen.findByRole("heading", { name: "Sections and lessons" });
    await user.click(screen.getByRole("button", { name: "Publish course" }));

    expect(await screen.findByText("Course published")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Course is published" })).toBeInTheDocument();
  });

  it("creates a video lesson from the URL-based Sprint 3 editor", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <Routes>
        <Route
          path="/instructor/courses/:courseId/sections/:sectionId/lessons/new/:lessonType"
          element={<InstructorLessonCreatePage />}
        />
        <Route path="/instructor/courses/:courseId/content" element={<p>Content reached</p>} />
      </Routes>,
      {
        initialEntries: ["/instructor/courses/course_1/sections/section_1/lessons/new/video"],
        mocks: [
          {
            request: {
              query: CREATE_LESSON_MUTATION,
              variables: {
                input: {
                  section_id: "section_1",
                  type: "video",
                  title: "Sprint 3 intro video",
                  is_free_preview: true,
                  duration_min: 4,
                  content: {
                    video_url: "https://example.com/video.mp4",
                    duration_seconds: 240
                  }
                }
              }
            },
            result: {
              data: {
                createLesson: {
                  ...(baseCourse.sections?.[0].lessons?.[0] ?? {}),
                  _id: "lesson_new",
                  title: "Sprint 3 intro video"
                }
              }
            }
          }
        ]
      }
    );

    await user.type(screen.getByLabelText("Lesson title"), "Sprint 3 intro video");
    await user.type(screen.getByLabelText("Duration minutes"), "4");
    await user.type(screen.getByLabelText("Video URL"), "https://example.com/video.mp4");
    await user.type(screen.getByLabelText("Video duration seconds"), "240");
    await user.click(screen.getByRole("button", { name: "Create lesson" }));

    expect(await screen.findByText("Content reached")).toBeInTheDocument();
  });

  it("blocks flashcard lesson creation when fewer than two cards are complete", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <Routes>
        <Route
          path="/instructor/courses/:courseId/sections/:sectionId/lessons/new/:lessonType"
          element={<InstructorLessonCreatePage />}
        />
      </Routes>,
      {
        initialEntries: ["/instructor/courses/course_1/sections/section_1/lessons/new/flashcards"]
      }
    );

    await user.type(screen.getByLabelText("Lesson title"), "Key terms");
    await user.type(screen.getByLabelText("Card 1 front"), "Section");
    await user.type(screen.getByLabelText("Card 1 back"), "A group of lessons");
    await user.click(screen.getByRole("button", { name: "Create lesson" }));

    expect(
      await screen.findByText("Flashcard lessons need at least 2 complete cards.")
    ).toBeInTheDocument();
  });

  it("renders the public course detail outline with real lessons", async () => {
    renderWithProviders(
      <Routes>
        <Route path="/courses/:courseId" element={<CourseDetailPage />} />
      </Routes>,
      {
        initialEntries: ["/courses/course_1"],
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
                  ...baseCourse,
                  status: "published"
                }
              }
            }
          }
        ]
      }
    );

    expect(await screen.findByRole("heading", { name: "Course outline" })).toBeInTheDocument();
    expect(screen.getByText("Welcome video")).toBeInTheDocument();
    expect(screen.getByText("Locked article")).toBeInTheDocument();
    expect(screen.getByText("7 min · Locked")).toBeInTheDocument();
  });
});
