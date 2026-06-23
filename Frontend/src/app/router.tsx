import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout";
import { PublicLayout } from "./layouts/PublicLayout";
import { DevHealthPage } from "../routes/DevHealthPage";
import { ForgotPasswordPage } from "../routes/ForgotPasswordPage";
import { HomePage } from "../routes/HomePage";
import { LoginPage } from "../routes/LoginPage";
import { NotFoundPage } from "../routes/NotFoundPage";
import { AppShellPage } from "../routes/AppShellPage";
import { MockPaymentDemoPage } from "../routes/MockPaymentDemoPage";
import { PaymentCheckoutPage } from "../routes/PaymentCheckoutPage";
import { ProfilePage } from "../routes/ProfilePage";
import { RegisterPage } from "../routes/RegisterPage";
import { ResetPasswordPage } from "../routes/ResetPasswordPage";
import { PublicOnlyRoute, RequireAuth } from "../features/auth/guards";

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
