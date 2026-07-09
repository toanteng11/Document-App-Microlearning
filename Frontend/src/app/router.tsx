import type { ReactNode } from "react";
import { createBrowserRouter } from "react-router-dom";
import { PublicOnlyRoute, RequireAuth, RequireRole } from "../features/auth/guards";
import { lazyNamed } from "./lazyNamed";
import { LazyRoute } from "./lazyRoute";
import { AdminLayout } from "./layouts/AdminLayout";
import { AppLayout } from "./layouts/AppLayout";
import { InstructorLayout } from "./layouts/InstructorLayout";
import { PublicLayout } from "./layouts/PublicLayout";
import { RouteErrorState } from "./RouteErrorState";

const AdminAuditLogsPage = lazyNamed(
  () => import("../routes/AdminAuditLogsPage"),
  "AdminAuditLogsPage"
);
const AdminCourseDetailPage = lazyNamed(
  () => import("../routes/AdminCourseDetailPage"),
  "AdminCourseDetailPage"
);
const AdminCoursesPage = lazyNamed(() => import("../routes/AdminCoursesPage"), "AdminCoursesPage");
const AdminDashboardPage = lazyNamed(
  () => import("../routes/AdminDashboardPage"),
  "AdminDashboardPage"
);
const AdminTicketDetailPage = lazyNamed(
  () => import("../routes/AdminTicketDetailPage"),
  "AdminTicketDetailPage"
);
const AdminTicketsPage = lazyNamed(() => import("../routes/AdminTicketsPage"), "AdminTicketsPage");
const AdminUserDetailPage = lazyNamed(
  () => import("../routes/AdminUserDetailPage"),
  "AdminUserDetailPage"
);
const AdminUsersPage = lazyNamed(() => import("../routes/AdminUsersPage"), "AdminUsersPage");
const AppShellPage = lazyNamed(() => import("../routes/AppShellPage"), "AppShellPage");
const CourseDetailPage = lazyNamed(() => import("../routes/CourseDetailPage"), "CourseDetailPage");
const CoursesPage = lazyNamed(() => import("../routes/CoursesPage"), "CoursesPage");
const DevHealthPage = lazyNamed(() => import("../routes/DevHealthPage"), "DevHealthPage");
const ForgotPasswordPage = lazyNamed(
  () => import("../routes/ForgotPasswordPage"),
  "ForgotPasswordPage"
);
const HomePage = lazyNamed(() => import("../routes/HomePage"), "HomePage");
const InstructorCourseContentPage = lazyNamed(
  () => import("../routes/InstructorCourseContentPage"),
  "InstructorCourseContentPage"
);
const InstructorCourseCreatePage = lazyNamed(
  () => import("../routes/InstructorCourseCreatePage"),
  "InstructorCourseCreatePage"
);
const InstructorCourseEditPage = lazyNamed(
  () => import("../routes/InstructorCourseEditPage"),
  "InstructorCourseEditPage"
);
const InstructorCoursesPage = lazyNamed(
  () => import("../routes/InstructorCoursesPage"),
  "InstructorCoursesPage"
);
const InstructorDashboardPage = lazyNamed(
  () => import("../routes/InstructorDashboardPage"),
  "InstructorDashboardPage"
);
const InstructorLessonCreatePage = lazyNamed(
  () => import("../routes/InstructorLessonCreatePage"),
  "InstructorLessonCreatePage"
);
const InstructorLessonEditPage = lazyNamed(
  () => import("../routes/InstructorLessonEditPage"),
  "InstructorLessonEditPage"
);
const InstructorMessagesPage = lazyNamed(
  () => import("../routes/MessagingInboxPage"),
  "InstructorMessagesPage"
);
const InstructorSupportNewPage = lazyNamed(
  () => import("../routes/SupportTicketCreatePage"),
  "InstructorSupportNewPage"
);
const LearnerCourseProgressPage = lazyNamed(
  () => import("../routes/LearnerCourseProgressPage"),
  "LearnerCourseProgressPage"
);
const LearnerCoursesPage = lazyNamed(
  () => import("../routes/LearnerCoursesPage"),
  "LearnerCoursesPage"
);
const LearnerDashboardPage = lazyNamed(
  () => import("../routes/LearnerDashboardPage"),
  "LearnerDashboardPage"
);
const LearnerLessonPlayerPage = lazyNamed(
  () => import("../routes/LearnerLessonPlayerPage"),
  "LearnerLessonPlayerPage"
);
const LearnerMessagesPage = lazyNamed(
  () => import("../routes/MessagingInboxPage"),
  "LearnerMessagesPage"
);
const LoginPage = lazyNamed(() => import("../routes/LoginPage"), "LoginPage");
const MockPaymentDemoPage = lazyNamed(
  () => import("../routes/MockPaymentDemoPage"),
  "MockPaymentDemoPage"
);
const NotFoundPage = lazyNamed(() => import("../routes/NotFoundPage"), "NotFoundPage");
const NotificationsPage = lazyNamed(
  () => import("../routes/NotificationsPage"),
  "NotificationsPage"
);
const PaymentCheckoutPage = lazyNamed(
  () => import("../routes/PaymentCheckoutPage"),
  "PaymentCheckoutPage"
);
const ProfilePage = lazyNamed(() => import("../routes/ProfilePage"), "ProfilePage");
const RegisterPage = lazyNamed(() => import("../routes/RegisterPage"), "RegisterPage");
const ResetPasswordPage = lazyNamed(
  () => import("../routes/ResetPasswordPage"),
  "ResetPasswordPage"
);
const SupportMyTicketsPage = lazyNamed(
  () => import("../routes/SupportMyTicketsPage"),
  "SupportMyTicketsPage"
);
const SupportNewPage = lazyNamed(() => import("../routes/SupportTicketCreatePage"), "SupportNewPage");

function routeScreen(element: ReactNode, title: string) {
  return <LazyRoute title={title}>{element}</LazyRoute>;
}

export function createAppRouter() {
  return createBrowserRouter([
    {
      path: "/",
      element: <PublicLayout />,
      errorElement: <RouteErrorState />,
      children: [
        {
          index: true,
          element: routeScreen(<HomePage />, "Loading home")
        },
        {
          path: "login",
          element: (
            <PublicOnlyRoute>
              {routeScreen(<LoginPage />, "Loading login")}
            </PublicOnlyRoute>
          )
        },
        {
          path: "register",
          element: (
            <PublicOnlyRoute>
              {routeScreen(<RegisterPage />, "Loading registration")}
            </PublicOnlyRoute>
          )
        },
        {
          path: "forgot-password",
          element: (
            <PublicOnlyRoute>
              {routeScreen(<ForgotPasswordPage />, "Loading password recovery")}
            </PublicOnlyRoute>
          )
        },
        {
          path: "reset-password",
          element: (
            <PublicOnlyRoute>
              {routeScreen(<ResetPasswordPage />, "Loading password reset")}
            </PublicOnlyRoute>
          )
        },
        {
          path: "courses",
          element: routeScreen(<CoursesPage />, "Loading course catalog")
        },
        {
          path: "courses/:courseId",
          element: routeScreen(<CourseDetailPage />, "Loading course detail")
        },
        {
          path: "dev/health",
          element: routeScreen(<DevHealthPage />, "Loading dev health")
        },
        {
          path: "dev/payment-demo",
          element: routeScreen(<MockPaymentDemoPage />, "Loading payment demo")
        }
      ]
    },
    {
      path: "/instructor",
      errorElement: <RouteErrorState />,
      element: (
        <RequireAuth>
          <RequireRole roles={["instructor"]}>
            <InstructorLayout />
          </RequireRole>
        </RequireAuth>
      ),
      children: [
        {
          index: true,
          element: routeScreen(<InstructorDashboardPage />, "Loading instructor dashboard")
        },
        {
          path: "courses",
          element: routeScreen(<InstructorCoursesPage />, "Loading instructor courses")
        },
        {
          path: "messages",
          element: routeScreen(<InstructorMessagesPage />, "Loading instructor messages")
        },
        {
          path: "support/new",
          element: routeScreen(<InstructorSupportNewPage />, "Loading support form")
        },
        {
          path: "courses/new",
          element: routeScreen(<InstructorCourseCreatePage />, "Loading course creator")
        },
        {
          path: "courses/:courseId/edit",
          element: routeScreen(<InstructorCourseEditPage />, "Loading course editor")
        },
        {
          path: "courses/:courseId/content",
          element: routeScreen(<InstructorCourseContentPage />, "Loading content manager")
        },
        {
          path: "courses/:courseId/sections/:sectionId/lessons/new/:lessonType",
          element: routeScreen(<InstructorLessonCreatePage />, "Loading lesson creator")
        },
        {
          path: "lessons/:lessonId/:lessonType",
          element: routeScreen(<InstructorLessonEditPage />, "Loading lesson editor")
        }
      ]
    },
    {
      path: "/payments/:sessionId",
      errorElement: <RouteErrorState />,
      element: (
        <RequireAuth>
          <RequireRole roles={["learner"]}>
            <AppLayout />
          </RequireRole>
        </RequireAuth>
      ),
      children: [
        {
          index: true,
          element: routeScreen(<PaymentCheckoutPage />, "Loading checkout")
        }
      ]
    },
    {
      path: "/learn",
      errorElement: <RouteErrorState />,
      element: (
        <RequireAuth>
          <RequireRole roles={["learner"]}>
            <AppLayout />
          </RequireRole>
        </RequireAuth>
      ),
      children: [
        {
          index: true,
          element: routeScreen(<LearnerDashboardPage />, "Loading learner dashboard")
        },
        {
          path: "courses",
          element: routeScreen(<LearnerCoursesPage />, "Loading my courses")
        },
        {
          path: "messages",
          element: routeScreen(<LearnerMessagesPage />, "Loading learner messages")
        },
        {
          path: "enrollments/:enrollmentId/progress",
          element: routeScreen(<LearnerCourseProgressPage />, "Loading course progress")
        },
        {
          path: "enrollments/:enrollmentId/lessons/:lessonId/:lessonType",
          element: routeScreen(<LearnerLessonPlayerPage />, "Loading lesson player")
        }
      ]
    },
    {
      path: "/notifications",
      errorElement: <RouteErrorState />,
      element: (
        <RequireAuth>
          <AppLayout />
        </RequireAuth>
      ),
      children: [
        {
          index: true,
          element: routeScreen(<NotificationsPage />, "Loading notifications")
        }
      ]
    },
    {
      path: "/support",
      errorElement: <RouteErrorState />,
      element: (
        <RequireAuth>
          <AppLayout />
        </RequireAuth>
      ),
      children: [
        {
          path: "new",
          element: routeScreen(<SupportNewPage />, "Loading support form")
        },
        {
          path: "my",
          element: routeScreen(<SupportMyTicketsPage />, "Loading support tickets")
        }
      ]
    },
    {
      path: "/admin",
      errorElement: <RouteErrorState />,
      element: (
        <RequireAuth>
          <RequireRole roles={["admin"]}>
            <AdminLayout />
          </RequireRole>
        </RequireAuth>
      ),
      children: [
        {
          index: true,
          element: routeScreen(<AdminDashboardPage />, "Loading admin dashboard")
        },
        {
          path: "users",
          element: routeScreen(<AdminUsersPage />, "Loading users")
        },
        {
          path: "users/:userId",
          element: routeScreen(<AdminUserDetailPage />, "Loading user detail")
        },
        {
          path: "courses",
          element: routeScreen(<AdminCoursesPage />, "Loading admin courses")
        },
        {
          path: "courses/:courseId",
          element: routeScreen(<AdminCourseDetailPage />, "Loading admin course detail")
        },
        {
          path: "tickets",
          element: routeScreen(<AdminTicketsPage />, "Loading admin tickets")
        },
        {
          path: "tickets/:ticketId",
          element: routeScreen(<AdminTicketDetailPage />, "Loading ticket detail")
        },
        {
          path: "audit-logs",
          element: routeScreen(<AdminAuditLogsPage />, "Loading audit logs")
        }
      ]
    },
    {
      path: "/app",
      errorElement: <RouteErrorState />,
      element: (
        <RequireAuth>
          <AppLayout />
        </RequireAuth>
      ),
      children: [
        {
          index: true,
          element: routeScreen(<AppShellPage />, "Loading dashboard")
        }
      ]
    },
    {
      path: "/profile",
      errorElement: <RouteErrorState />,
      element: (
        <RequireAuth>
          <AppLayout />
        </RequireAuth>
      ),
      children: [
        {
          index: true,
          element: routeScreen(<ProfilePage />, "Loading profile")
        }
      ]
    },
    {
      path: "*",
      element: routeScreen(<NotFoundPage />, "Loading not found page")
    }
  ]);
}
