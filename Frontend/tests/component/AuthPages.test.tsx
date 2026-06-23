import { MockedProvider } from "@apollo/client/testing/react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { AuthContext, type AuthContextValue } from "../../src/features/auth/auth-context";
import { ForgotPasswordPage } from "../../src/routes/ForgotPasswordPage";
import { LoginPage } from "../../src/routes/LoginPage";
import { RegisterPage } from "../../src/routes/RegisterPage";
import { ResetPasswordPage } from "../../src/routes/ResetPasswordPage";
import { FORGOT_PASSWORD_MUTATION } from "../../src/graphql/mutations/auth";

const anonymousAuthValue: AuthContextValue = {
  status: "anonymous",
  user: null,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  refreshSession: vi.fn(),
  refetchMe: vi.fn()
};

function renderWithAuth(ui: React.ReactElement, authValue = anonymousAuthValue) {
  return render(
    <MockedProvider>
      <AuthContext.Provider value={authValue}>
        <MemoryRouter>{ui}</MemoryRouter>
      </AuthContext.Provider>
    </MockedProvider>
  );
}

describe("Auth pages", () => {
  it("shows login validation errors", async () => {
    const user = userEvent.setup();
    renderWithAuth(<LoginPage />);

    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(await screen.findByText("Email không hợp lệ")).toBeInTheDocument();
    expect(screen.getByText("Vui lòng nhập mật khẩu")).toBeInTheDocument();
  });

  it("shows register password validation", async () => {
    const user = userEvent.setup();
    renderWithAuth(<RegisterPage />);

    await user.type(screen.getByLabelText("Họ tên"), "Learner One");
    await user.type(screen.getByLabelText("Email"), "learner@example.test");
    await user.type(screen.getByLabelText("Mật khẩu"), "password");
    await user.click(screen.getByRole("button", { name: "Tạo tài khoản" }));

    expect(await screen.findByText(/Mật khẩu cần tối thiểu/)).toBeInTheDocument();
  });

  it("shows safe success for forgot password", async () => {
    const user = userEvent.setup();
    render(
      <MockedProvider
        mocks={[
          {
            request: {
              query: FORGOT_PASSWORD_MUTATION,
              variables: { email: "learner@example.test" }
            },
            result: {
              data: {
                forgotPassword: {
                  success: true,
                  message: "Nếu email hợp lệ, hướng dẫn đặt lại mật khẩu đã được gửi."
                }
              }
            }
          }
        ]}
      >
        <MemoryRouter>
          <ForgotPasswordPage />
        </MemoryRouter>
      </MockedProvider>
    );

    await user.type(screen.getByLabelText("Email"), "learner@example.test");
    await user.click(screen.getByRole("button", { name: "Gửi hướng dẫn" }));

    expect(await screen.findByText(/Nếu email hợp lệ/)).toBeInTheDocument();
  });

  it("handles reset password missing token", () => {
    render(
      <MockedProvider>
        <MemoryRouter initialEntries={["/reset-password"]}>
          <ResetPasswordPage />
        </MemoryRouter>
      </MockedProvider>
    );

    expect(screen.getByText(/thiếu token/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lưu mật khẩu mới" })).toBeDisabled();
    expect(screen.getByRole("link", { name: "Yêu cầu liên kết mới" })).toHaveAttribute(
      "href",
      "/forgot-password"
    );
  });
});
