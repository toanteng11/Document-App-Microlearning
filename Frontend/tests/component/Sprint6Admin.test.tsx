import { MockedProvider } from "@apollo/client/testing/react";
import type { MockedResponse } from "@apollo/client/testing";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ArchiveCourseDialog } from "../../src/features/admin/components/ArchiveCourseDialog";
import { UserRoleEditor } from "../../src/features/admin/components/UserRoleEditor";
import type { AuditLog } from "../../src/features/admin/admin.types";
import {
  GET_ADMIN_DASHBOARD_SUMMARY_QUERY,
  GET_ADMIN_COURSE_DETAIL_QUERY,
  GET_ALL_USERS_QUERY,
  GET_AUDIT_LOGS_QUERY,
  GET_AUDIT_LOG_BY_ID_QUERY
} from "../../src/features/admin/admin.graphql";
import type { AuthUser } from "../../src/features/auth/auth.types";
import type { Course } from "../../src/features/catalog/course.types";
import { AdminAuditLogsPage } from "../../src/routes/AdminAuditLogsPage";
import { AdminCourseDetailPage } from "../../src/routes/AdminCourseDetailPage";
import { AdminDashboardPage } from "../../src/routes/AdminDashboardPage";
import { AdminUsersPage } from "../../src/routes/AdminUsersPage";

const adminUser: AuthUser & { __typename: "User" } = {
  __typename: "User",
  _id: "admin_1",
  full_name: "Admin One",
  email: "admin@example.test",
  avatar_url: null,
  roles: ["admin"],
  bio: null,
  is_active: true,
  created_at: "2026-06-24T00:00:00.000Z",
  updated_at: "2026-06-24T00:00:00.000Z"
};

const instructorUser: AuthUser & { __typename: "User" } = {
  __typename: "User",
  _id: "instructor_1",
  full_name: "Instructor One",
  email: "instructor@example.test",
  avatar_url: null,
  roles: ["instructor"],
  bio: null,
  is_active: true,
  created_at: "2026-06-24T00:00:00.000Z",
  updated_at: "2026-06-24T00:00:00.000Z"
};

const learnerUser: AuthUser & { __typename: "User" } = {
  __typename: "User",
  _id: "learner_1",
  full_name: "Learner One",
  email: "learner@example.test",
  avatar_url: null,
  roles: ["learner"],
  bio: null,
  is_active: true,
  created_at: "2026-06-24T00:00:00.000Z",
  updated_at: "2026-06-24T00:00:00.000Z"
};

const course: Course = {
  __typename: "Course",
  _id: "course_1",
  title: "React Admin Review",
  description: "A short course used for admin review tests.",
  thumbnail_url: null,
  instructor: {
    _id: instructorUser._id,
    full_name: instructorUser.full_name,
    email: instructorUser.email,
    avatar_url: null
  },
  price: 49000,
  level: "beginner",
  category: "technology",
  tags: ["react"],
  status: "published",
  is_free_preview: true,
  total_lessons: 6,
  total_duration_min: 42,
  enrollment_count: 18,
  created_at: "2026-06-24T00:00:00.000Z",
  updated_at: "2026-06-25T00:00:00.000Z"
};

const auditLog: AuditLog = {
  __typename: "AuditLog",
  _id: "audit_1",
  actor: adminUser,
  actor_id: adminUser._id,
  action: "user.role_update",
  target_type: "user",
  target_id: learnerUser._id,
  request_id: "request_1",
  ip: "127.0.0.1",
  user_agent: "vitest",
  metadata: {
    before: ["learner"],
    after: ["learner", "instructor"]
  },
  created_at: "2026-06-24T02:00:00.000Z"
};

function pagination(total: number) {
  return {
    __typename: "PaginationInfo",
    total,
    page: 1,
    limit: 20,
    totalPages: total > 0 ? 1 : 0,
    hasNextPage: false,
    hasPrevPage: false
  };
}

function renderWithRouter(
  ui: React.ReactElement,
  mocks: MockedResponse[] = [],
  initialEntries: string[] = ["/"]
) {
  return render(
    <MockedProvider mocks={mocks}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </MockedProvider>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Sprint 6 admin frontend", () => {
  it("renders admin dashboard KPI and recent audit data", async () => {
    renderWithRouter(<AdminDashboardPage />, [
      {
        request: {
          query: GET_ADMIN_DASHBOARD_SUMMARY_QUERY
        },
        result: {
          data: {
            getAdminDashboardSummary: {
              __typename: "AdminDashboardSummary",
              users: {
                __typename: "AdminUserSummary",
                total: 42,
                active: 40,
                inactive: 2,
                admin_count: 3,
                instructor_count: 9,
                learner_count: 30
              },
              courses: {
                __typename: "AdminCourseSummary",
                total: 16,
                draft: 4,
                published: 10,
                archived: 2,
                free: 6,
                paid: 10
              },
              tickets: {
                __typename: "AdminTicketSummary",
                total: 8,
                open: 2,
                in_progress: 3,
                resolved: 2,
                closed: 1,
                urgent: 1
              },
              audit: {
                __typename: "AdminAuditSummary",
                total_24h: 5,
                recent_logs: [auditLog]
              }
            }
          }
        }
      }
    ]);

    expect(await screen.findByRole("heading", { name: "Operations dashboard" })).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
    expect(screen.getByText("user.role_update")).toBeInTheDocument();
  });

  it("renders admin user list from GraphQL filters", async () => {
    renderWithRouter(
      <Routes>
        <Route path="/" element={<AdminUsersPage />} />
      </Routes>,
      [
        {
          request: {
            query: GET_ALL_USERS_QUERY,
            variables: {
              filter: {
                search: null,
                role: null,
                is_active: null
              },
              pagination: {
                page: 1,
                limit: 20
              }
            }
          },
          result: {
            data: {
              getAllUsers: {
                __typename: "UserListResult",
                users: [adminUser, instructorUser],
                pagination: pagination(2)
              }
            }
          }
        }
      ]
    );

    expect(await screen.findByRole("heading", { name: "User management" })).toBeInTheDocument();
    expect(screen.getByText("admin@example.test")).toBeInTheDocument();
    expect(screen.getByText("Instructor One")).toBeInTheDocument();
  });

  it("blocks empty role assignment before calling mutation handler", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(async () => undefined);

    render(<UserRoleEditor roles={["learner"]} onSubmit={onSubmit} />);

    await user.click(screen.getByLabelText("Learner"));
    await user.click(screen.getByRole("button", { name: "Save roles" }));

    expect(screen.getByText("Select at least one role.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("requires archive reason before admin archive action", async () => {
    const user = userEvent.setup();
    const onArchive = vi.fn(async () => undefined);

    render(<ArchiveCourseDialog onArchive={onArchive} />);

    await user.type(screen.getByLabelText(/Archive reason/), "short");
    await user.click(screen.getByRole("button", { name: "Archive course" }));

    expect(screen.getByText("Archive reason must be at least 10 characters.")).toBeInTheDocument();
    expect(onArchive).not.toHaveBeenCalled();
  });

  it("renders admin course detail stats and archive action", async () => {
    renderWithRouter(
      <Routes>
        <Route path="/admin/courses/:courseId" element={<AdminCourseDetailPage />} />
      </Routes>,
      [
        {
          request: {
            query: GET_ADMIN_COURSE_DETAIL_QUERY,
            variables: {
              id: course._id
            }
          },
          result: {
            data: {
              getCourseById: course,
              getCourseStats: {
                __typename: "CourseStats",
                course_id: course._id,
                enrollment_count: 18,
                active_count: 14,
                completed_count: 4,
                average_progress_percent: 67,
                lesson_count: 6,
                total_duration_min: 42
              }
            }
          }
        }
      ],
      ["/admin/courses/course_1"]
    );

    expect(await screen.findByRole("heading", { name: "React Admin Review" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Course stats" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Archive course" })).toBeInTheDocument();
  });

  it("opens audit metadata from the audit log table", async () => {
    const user = userEvent.setup();

    renderWithRouter(<AdminAuditLogsPage />, [
      {
        request: {
          query: GET_AUDIT_LOGS_QUERY,
          variables: {
            filter: {
              actorId: null,
              action: null,
              target_type: null,
              target_id: null,
              date_from: null,
              date_to: null
            },
            pagination: {
              page: 1,
              limit: 20
            }
          }
        },
        result: {
          data: {
            getAuditLogs: {
              __typename: "AuditLogListResult",
              logs: [auditLog],
              pagination: pagination(1)
            }
          }
        }
      },
      {
        request: {
          query: GET_AUDIT_LOG_BY_ID_QUERY,
          variables: {
            id: auditLog._id
          }
        },
        result: {
          data: {
            getAuditLogById: auditLog
          }
        }
      }
    ]);

    expect(await screen.findByRole("heading", { name: "Audit logs" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Open" }));

    await waitFor(() => {
      expect(screen.getByLabelText("Audit metadata")).toHaveTextContent("user.role_update");
      expect(screen.getByLabelText("Audit metadata")).toHaveTextContent("before");
    });
  });

});
