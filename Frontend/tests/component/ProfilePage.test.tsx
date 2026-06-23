import { MockedProvider } from "@apollo/client/testing/react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { AuthContext, type AuthContextValue } from "../../src/features/auth/auth-context";
import type { AuthUser } from "../../src/features/auth/auth.types";
import { GET_MY_PROFILE_QUERY } from "../../src/graphql/queries/profile";
import { ProfilePage } from "../../src/routes/ProfilePage";

const profileUser: AuthUser = {
  _id: "user_1",
  full_name: "Learner One",
  email: "learner@example.test",
  roles: ["learner"],
  bio: "Focused learner",
  avatar_url: null,
  is_active: true,
  created_at: "2026-06-23T00:00:00.000Z",
  updated_at: "2026-06-23T00:00:00.000Z"
};

const authValue: AuthContextValue = {
  status: "authenticated",
  user: profileUser,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  refreshSession: vi.fn(),
  refetchMe: vi.fn()
};

describe("ProfilePage", () => {
  it("loads the current profile and keeps email read-only", async () => {
    render(
      <MockedProvider
        mocks={[
          {
            request: {
              query: GET_MY_PROFILE_QUERY
            },
            result: {
              data: {
                getMyProfile: profileUser
              }
            }
          }
        ]}
      >
        <AuthContext.Provider value={authValue}>
          <MemoryRouter>
            <ProfilePage />
          </MemoryRouter>
        </AuthContext.Provider>
      </MockedProvider>
    );

    expect(await screen.findByDisplayValue("Learner One")).toBeInTheDocument();
    expect(screen.getByDisplayValue("learner@example.test")).toHaveAttribute("readonly");
  });
});
