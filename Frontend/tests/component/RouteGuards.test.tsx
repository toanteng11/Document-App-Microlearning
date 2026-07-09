import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext, type AuthContextValue } from "../../src/features/auth/auth-context";
import { PublicOnlyRoute, RequireAuth, RequireRole } from "../../src/features/auth/guards";

const anonymousAuthValue: AuthContextValue = {
  status: "anonymous",
  user: null,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  refreshSession: vi.fn(),
  refetchMe: vi.fn()
};

const authenticatedAuthValue: AuthContextValue = {
  ...anonymousAuthValue,
  status: "authenticated",
  user: {
    _id: "user_1",
    full_name: "Learner One",
    email: "learner@example.test",
    roles: ["learner"],
    is_active: true
  }
};

describe("route guards", () => {
  it("redirects anonymous users to login with next", async () => {
    render(
      <AuthContext.Provider value={anonymousAuthValue}>
        <MemoryRouter initialEntries={["/profile"]}>
          <Routes>
            <Route
              path="/profile"
              element={
                <RequireAuth>
                  <p>Profile content</p>
                </RequireAuth>
              }
            />
            <Route path="/login" element={<p>Login route</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(await screen.findByText("Login route")).toBeInTheDocument();
  });

  it("redirects authenticated users away from public-only routes", async () => {
    render(
      <AuthContext.Provider value={authenticatedAuthValue}>
        <MemoryRouter initialEntries={["/login"]}>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <p>Login content</p>
                </PublicOnlyRoute>
              }
            />
            <Route path="/learn" element={<p>Learner route</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(await screen.findByText("Learner route")).toBeInTheDocument();
  });

  it("shows forbidden state when learner opens an instructor route", async () => {
    render(
      <AuthContext.Provider value={authenticatedAuthValue}>
        <MemoryRouter initialEntries={["/instructor"]}>
          <Routes>
            <Route
              path="/instructor"
              element={
                <RequireRole roles={["instructor"]}>
                  <p>Instructor route</p>
                </RequireRole>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(await screen.findByRole("heading", { name: "Forbidden" })).toBeInTheDocument();
    expect(screen.queryByText("Instructor route")).not.toBeInTheDocument();
  });
});
