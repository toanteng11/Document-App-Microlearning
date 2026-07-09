import { MockedProvider } from "@apollo/client/testing/react";
import type { MockedResponse } from "@apollo/client/testing";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "../../src/features/auth/auth-context";
import type { AuthUser } from "../../src/features/auth/auth.types";
import type { Course } from "../../src/features/catalog/course.types";
import type { Enrollment } from "../../src/features/enrollment/enrollment.types";
import type { CourseProgressResult } from "../../src/features/learning/learning.types";
import type { PaymentSession } from "../../src/features/payment/payment.types";
import { ENROLL_COURSE_MUTATION } from "../../src/graphql/mutations/enrollments";
import { CONFIRM_PAYMENT_SESSION_MUTATION, CREATE_PAYMENT_SESSION_MUTATION } from "../../src/graphql/mutations/paymentSession";
import { CHECK_ENROLLMENT_QUERY, GET_MY_ENROLLMENTS_QUERY } from "../../src/graphql/queries/enrollments";
import { GET_PAYMENT_SESSION_QUERY } from "../../src/graphql/queries/paymentSession";
import { GET_COURSE_PROGRESS_QUERY } from "../../src/graphql/queries/progress";
import { CourseDetailPage } from "../../src/routes/CourseDetailPage";
import { LearnerCourseProgressPage } from "../../src/routes/LearnerCourseProgressPage";
import { LearnerDashboardPage } from "../../src/routes/LearnerDashboardPage";
import { PaymentCheckoutPage } from "../../src/routes/PaymentCheckoutPage";
import { GET_COURSE_DETAIL_QUERY } from "../../src/graphql/queries/courses";

const learnerUser: AuthUser = {
  _id: "learner_1",
  full_name: "Learner One",
  email: "learner@example.test",
  roles: ["learner"],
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

const learnerAuth: AuthContextValue = {
  ...anonymousAuth,
  status: "authenticated",
  user: learnerUser
};

const baseCourse: Course = {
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
  total_lessons: 1,
  total_duration_min: 4,
  enrollment_count: 12,
  created_at: "2026-06-24T00:00:00.000Z",
  updated_at: "2026-06-24T00:00:00.000Z",
  instructor: {
    _id: "instructor_1",
    full_name: "Instructor One",
    email: "instructor@example.test",
    avatar_url: null
  },
  sections: []
};

const activeEnrollment: Enrollment = {
  __typename: "Enrollment",
  _id: "enrollment_1",
  course_id: "course_1",
  learner_id: "learner_1",
  course: baseCourse,
  status: "active",
  progress_percent: 0,
  completed_at: null,
  enrolled_at: "2026-06-24T00:00:00.000Z",
  last_accessed_at: "2026-06-24T00:00:00.000Z",
  created_at: "2026-06-24T00:00:00.000Z",
  updated_at: "2026-06-24T00:00:00.000Z"
};

const paymentSession: PaymentSession = {
  __typename: "PaymentSession",
  _id: "session_1",
  course_id: "course_paid",
  learner_id: "learner_1",
  amount: 299000,
  currency: "VND",
  status: "pending",
  expires_at: new Date(Date.now() + 600_000).toISOString(),
  paid_at: null,
  course: {
    ...baseCourse,
    _id: "course_paid",
    title: "Paid React Course",
    price: 299000
  },
  enrollment: null
};

const progressResult: CourseProgressResult = {
  __typename: "CourseProgressResult",
  enrollment: activeEnrollment,
  sections: [
    {
      __typename: "SectionProgress",
      section: {
        __typename: "Section",
        _id: "section_1",
        course_id: "course_1",
        title: "Introduction",
        description: null,
        order: 1,
        lesson_count: 1,
        created_at: "2026-06-24T00:00:00.000Z",
        updated_at: "2026-06-24T00:00:00.000Z"
      },
      completed_count: 0,
      total_count: 1,
      lessons: [
        {
          __typename: "LessonProgressItem",
          _id: "pending:enrollment_1:lesson_1",
          lesson_id: "lesson_1",
          is_completed: false,
          last_position_sec: null,
          completed_at: null,
          updated_at: "2026-06-24T00:00:00.000Z",
          lesson: {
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
            content: null
          }
        }
      ]
    }
  ]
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
      <AuthContext.Provider value={options.auth ?? learnerAuth}>
        <MemoryRouter initialEntries={options.initialEntries ?? ["/"]}>{ui}</MemoryRouter>
      </AuthContext.Provider>
    </MockedProvider>
  );
}

describe("Sprint 4 learner frontend", () => {
  it("shows login CTA for guest course enrollment", async () => {
    renderWithProviders(
      <Routes>
        <Route path="/courses/:courseId" element={<CourseDetailPage />} />
      </Routes>,
      {
        initialEntries: ["/courses/course_1"],
        auth: anonymousAuth,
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

    expect(await screen.findByRole("link", { name: "Sign in to enroll" })).toHaveAttribute(
      "href",
      "/login?next=%2Fcourses%2Fcourse_1"
    );
  });

  it("enrolls a learner into a free course and navigates to progress", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <Routes>
        <Route path="/courses/:courseId" element={<CourseDetailPage />} />
        <Route path="/learn/enrollments/:enrollmentId/progress" element={<p>Progress reached</p>} />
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
                getCourseById: baseCourse
              }
            }
          },
          {
            request: {
              query: CHECK_ENROLLMENT_QUERY,
              variables: {
                courseId: "course_1"
              }
            },
            result: {
              data: {
                checkEnrollment: null
              }
            }
          },
          {
            request: {
              query: ENROLL_COURSE_MUTATION,
              variables: {
                courseId: "course_1"
              }
            },
            result: {
              data: {
                enrollCourse: activeEnrollment
              }
            }
          },
          {
            request: {
              query: CHECK_ENROLLMENT_QUERY,
              variables: {
                courseId: "course_1"
              }
            },
            result: {
              data: {
                checkEnrollment: activeEnrollment
              }
            }
          }
        ]
      }
    );

    await user.click(await screen.findByRole("button", { name: "Enroll for free" }));

    expect(await screen.findByText("Progress reached")).toBeInTheDocument();
  });

  it("creates a mock payment session for a paid course", async () => {
    const user = userEvent.setup();
    const paidCourse = {
      ...baseCourse,
      _id: "course_paid",
      title: "Paid React Course",
      price: 299000
    };

    renderWithProviders(
      <Routes>
        <Route path="/courses/:courseId" element={<CourseDetailPage />} />
        <Route path="/payments/:sessionId" element={<p>Checkout reached</p>} />
      </Routes>,
      {
        initialEntries: ["/courses/course_paid"],
        mocks: [
          {
            request: {
              query: GET_COURSE_DETAIL_QUERY,
              variables: {
                id: "course_paid"
              }
            },
            result: {
              data: {
                getCourseById: paidCourse
              }
            }
          },
          {
            request: {
              query: CHECK_ENROLLMENT_QUERY,
              variables: {
                courseId: "course_paid"
              }
            },
            result: {
              data: {
                checkEnrollment: null
              }
            }
          },
          {
            request: {
              query: CREATE_PAYMENT_SESSION_MUTATION,
              variables: {
                courseId: "course_paid"
              }
            },
            result: {
              data: {
                createPaymentSession: paymentSession
              }
            }
          }
        ]
      }
    );

    await user.click(await screen.findByRole("button", { name: "Enroll with mock payment" }));

    expect(await screen.findByText("Checkout reached")).toBeInTheDocument();
  });

  it("confirms mock payment and shows continue learning", async () => {
    const user = userEvent.setup();
    const paidSession: PaymentSession = {
      ...paymentSession,
      status: "paid",
      paid_at: "2026-06-24T00:00:00.000Z",
      enrollment: activeEnrollment
    };

    renderWithProviders(
      <Routes>
        <Route path="/payments/:sessionId" element={<PaymentCheckoutPage />} />
      </Routes>,
      {
        initialEntries: ["/payments/session_1"],
        mocks: [
          {
            request: {
              query: GET_PAYMENT_SESSION_QUERY,
              variables: {
                id: "session_1"
              }
            },
            result: {
              data: {
                getPaymentSession: paymentSession
              }
            }
          },
          {
            request: {
              query: CONFIRM_PAYMENT_SESSION_MUTATION,
              variables: {
                id: "session_1"
              }
            },
            result: {
              data: {
                confirmPaymentSession: {
                  session: paidSession,
                  enrollment: activeEnrollment
                }
              }
            }
          },
          {
            request: {
              query: GET_PAYMENT_SESSION_QUERY,
              variables: {
                id: "session_1"
              }
            },
            result: {
              data: {
                getPaymentSession: paidSession
              }
            }
          }
        ]
      }
    );

    await user.click(await screen.findByRole("button", { name: "Pay demo now" }));

    expect(await screen.findByText("Enrollment granted")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continue learning" })).toHaveAttribute(
      "href",
      "/learn/enrollments/enrollment_1/progress"
    );
  });

  it("renders learner dashboard empty state", async () => {
    renderWithProviders(<LearnerDashboardPage />, {
      mocks: [
        {
          request: {
            query: GET_MY_ENROLLMENTS_QUERY,
            variables: {
              status: "active",
              pagination: {
                page: 1,
                limit: 6
              }
            }
          },
          result: {
            data: {
              getMyEnrollments: {
                __typename: "EnrollmentListResult",
                enrollments: [],
                pagination: {
                  __typename: "PaginationInfo",
                  total: 0,
                  page: 1,
                  limit: 6,
                  totalPages: 0,
                  hasNextPage: false,
                  hasPrevPage: false
                }
              }
            }
          }
        },
        {
          request: {
            query: GET_MY_ENROLLMENTS_QUERY,
            variables: {
              status: "completed",
              pagination: {
                page: 1,
                limit: 1
              }
            }
          },
          result: {
            data: {
              getMyEnrollments: {
                __typename: "EnrollmentListResult",
                enrollments: [],
                pagination: {
                  __typename: "PaginationInfo",
                  total: 0,
                  page: 1,
                  limit: 1,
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

    expect(await screen.findByRole("heading", { name: "No active course yet" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse courses" })).toHaveAttribute("href", "/courses");
  });

  it("renders course progress tree with lesson route", async () => {
    renderWithProviders(
      <Routes>
        <Route
          path="/learn/enrollments/:enrollmentId/progress"
          element={<LearnerCourseProgressPage />}
        />
      </Routes>,
      {
        initialEntries: ["/learn/enrollments/enrollment_1/progress"],
        mocks: [
          {
            request: {
              query: GET_COURSE_PROGRESS_QUERY,
              variables: {
                enrollmentId: "enrollment_1"
              }
            },
            result: {
              data: {
                getCourseProgress: progressResult
              }
            }
          }
        ]
      }
    );

    expect(await screen.findByRole("heading", { name: "React Microlearning Basics" })).toBeInTheDocument();
    expect(screen.getByText("Welcome video")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start" })).toHaveAttribute(
      "href",
      "/learn/enrollments/enrollment_1/lessons/lesson_1/video"
    );
  });
});
