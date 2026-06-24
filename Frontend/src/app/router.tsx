import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout";
import { InstructorLayout } from "./layouts/InstructorLayout";
import { PublicLayout } from "./layouts/PublicLayout";
import { CourseDetailPage } from "../routes/CourseDetailPage";
import { CoursesPage } from "../routes/CoursesPage";
import { DevHealthPage } from "../routes/DevHealthPage";
import { ForgotPasswordPage } from "../routes/ForgotPasswordPage";
import { HomePage } from "../routes/HomePage";
import { InstructorCourseContentPage } from "../routes/InstructorCourseContentPage";
import { InstructorCourseCreatePage } from "../routes/InstructorCourseCreatePage";
import { InstructorCourseEditPage } from "../routes/InstructorCourseEditPage";
import { InstructorCoursesPage } from "../routes/InstructorCoursesPage";
import { InstructorDashboardPage } from "../routes/InstructorDashboardPage";
import { LoginPage } from "../routes/LoginPage";
import { NotFoundPage } from "../routes/NotFoundPage";
import { AppShellPage } from "../routes/AppShellPage";
import { MockPaymentDemoPage } from "../routes/MockPaymentDemoPage";
import { PaymentCheckoutPage } from "../routes/PaymentCheckoutPage";
import { ProfilePage } from "../routes/ProfilePage";
import { RegisterPage } from "../routes/RegisterPage";
import { ResetPasswordPage } from "../routes/ResetPasswordPage";
import { PublicOnlyRoute, RequireAuth, RequireRole } from "../features/auth/guards";

export function createAppRouter() {
  return createBrowserRouter([
    {
      path: "/",
      element: <PublicLayout />,
      children: [
        {
          index: true,
          element: <HomePage />
        },
        {
          path: "login",
          element: (
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          )
        },
        {
          path: "register",
          element: (
            <PublicOnlyRoute>
              <RegisterPage />
            </PublicOnlyRoute>
          )
        },
        {
          path: "forgot-password",
          element: (
            <PublicOnlyRoute>
              <ForgotPasswordPage />
            </PublicOnlyRoute>
          )
        },
        {
          path: "reset-password",
          element: (
            <PublicOnlyRoute>
              <ResetPasswordPage />
            </PublicOnlyRoute>
          )
        },
        {
          path: "courses",
          element: <CoursesPage />
        },
        {
          path: "courses/:courseId",
          element: <CourseDetailPage />
        },
        {
          path: "dev/health",
          element: <DevHealthPage />
        },
        {
          path: "dev/payment-demo",
          element: <MockPaymentDemoPage />
        }
      ]
    },
    {
      path: "/instructor",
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
          element: <InstructorDashboardPage />
        },
        {
          path: "courses",
          element: <InstructorCoursesPage />
        },
        {
          path: "courses/new",
          element: <InstructorCourseCreatePage />
        },
        {
          path: "courses/:courseId/edit",
          element: <InstructorCourseEditPage />
        },
        {
          path: "courses/:courseId/content",
          element: <InstructorCourseContentPage />
        }
      ]
    },
    {
      path: "/payments/:sessionId",
      element: <AppLayout />,
      children: [
        {
          index: true,
          element: <PaymentCheckoutPage />
        }
      ]
    },
    {
      path: "/app",
      element: (
        <RequireAuth>
          <AppLayout />
        </RequireAuth>
      ),
      children: [
        {
          index: true,
          element: <AppShellPage />
        }
      ]
    },
    {
      path: "/profile",
      element: (
        <RequireAuth>
          <AppLayout />
        </RequireAuth>
      ),
      children: [
        {
          index: true,
          element: <ProfilePage />
        }
      ]
    },
    {
      path: "*",
      element: <NotFoundPage />
    }
  ]);
}
