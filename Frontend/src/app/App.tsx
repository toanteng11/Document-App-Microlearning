import { RouterProvider } from "react-router-dom";
import { AppErrorBoundary } from "../shared/components/AppErrorBoundary";
import { AppProviders } from "./providers";
import { createAppRouter } from "./router";

const router = createAppRouter();

export function App() {
  return (
    <AppProviders>
      <AppErrorBoundary>
        <RouterProvider router={router} />
      </AppErrorBoundary>
    </AppProviders>
  );
}
