import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout";
import { PublicLayout } from "./layouts/PublicLayout";
import { DevHealthPage } from "../routes/DevHealthPage";
import { HomePage } from "../routes/HomePage";
import { NotFoundPage } from "../routes/NotFoundPage";
import { AppShellPage } from "../routes/AppShellPage";
import { MockPaymentDemoPage } from "../routes/MockPaymentDemoPage";
import { PaymentCheckoutPage } from "../routes/PaymentCheckoutPage";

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
      element: <AppLayout />,
      children: [
        {
          index: true,
          element: <AppShellPage />
        }
      ]
    },
    {
      path: "*",
      element: <NotFoundPage />
    }
  ]);
}
