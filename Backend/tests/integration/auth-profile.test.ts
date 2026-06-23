import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app/createApp";
import { UserModel } from "../../src/models/User.model";
import { RefreshTokenModel } from "../../src/models/RefreshToken.model";
import { hashPassword } from "../../src/modules/auth/password.service";
import { getMockEmailOutbox, resetMockEmailOutbox } from "../../src/services/email.service";
import {
  clearMemoryDatabase,
  startMemoryDatabase,
  stopMemoryDatabase
} from "../helpers/mongo-memory";

const registerMutation = `
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      accessToken
      user {
        _id
        full_name
        email
        roles
        is_active
      }
    }
  }
`;

const loginMutation = `
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      accessToken
      user {
        _id
        email
        roles
        is_active
      }
    }
  }
`;

const meQuery = `
  query Me {
    me {
      _id
      full_name
      email
      roles
      bio
      is_active
    }
  }
`;

function extractResetTokenFromOutbox(): string {
  const [message] = getMockEmailOutbox();
  const content = `${message.text ?? ""} ${message.html ?? ""}`;
  const match = content.match(/token=([^\s"<]+)/);

  if (!match?.[1]) {
    throw new Error("Reset token was not found in mock email outbox");
  }

  return decodeURIComponent(match[1]);
}

describe("Auth/Profile GraphQL", () => {
  let app: Awaited<ReturnType<typeof createApp>>;

  beforeAll(async () => {
    await startMemoryDatabase();
    app = await createApp();
  });

  beforeEach(async () => {
    await clearMemoryDatabase();
    resetMockEmailOutbox();
  });

  afterAll(async () => {
    await stopMemoryDatabase();
  });

  it("registers a learner and exposes the current user through me", async () => {
    const agent = request.agent(app);

    const registerResponse = await agent
      .post("/graphql")
      .send({
        query: registerMutation,
        variables: {
          input: {
            full_name: "Learner One",
            email: "learner@example.test",
            password: "Password123"
          }
        }
      })
      .expect(200);

    expect(registerResponse.body.errors).toBeUndefined();
    expect(registerResponse.body.data.register.user).toMatchObject({
      full_name: "Learner One",
      email: "learner@example.test",
      roles: ["learner"],
      is_active: true
    });
    expect(registerResponse.body.data.register.user.password_hash).toBeUndefined();
    expect(registerResponse.headers["set-cookie"]).toBeTruthy();

    const meResponse = await agent.post("/graphql").send({ query: meQuery }).expect(200);

    expect(meResponse.body.errors).toBeUndefined();
    expect(meResponse.body.data.me.email).toBe("learner@example.test");
  });

  it("rejects duplicate email and weak password with field-aware errors", async () => {
    const firstRegister = await request(app)
      .post("/graphql")
      .send({
        query: registerMutation,
        variables: {
          input: {
            full_name: "Learner One",
            email: "duplicate@example.test",
            password: "Password123"
          }
        }
      })
      .expect(200);

    expect(firstRegister.body.errors).toBeUndefined();

    const duplicateResponse = await request(app)
      .post("/graphql")
      .send({
        query: registerMutation,
        variables: {
          input: {
            full_name: "Learner Two",
            email: "duplicate@example.test",
            password: "Password123"
          }
        }
      })
      .expect(200);

    expect(duplicateResponse.body.errors[0].extensions).toMatchObject({
      code: "CONFLICT",
      field: "email"
    });

    const weakPasswordResponse = await request(app)
      .post("/graphql")
      .send({
        query: registerMutation,
        variables: {
          input: {
            full_name: "Learner Three",
            email: "weak@example.test",
            password: "password"
          }
        }
      })
      .expect(200);

    expect(weakPasswordResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "password"
    });
  });

  it("logs in active users and blocks inactive users", async () => {
    await UserModel.create({
      full_name: "Locked User",
      email: "locked@example.test",
      password_hash: await hashPassword("Password123"),
      roles: ["learner"],
      is_active: false
    });

    const lockedResponse = await request(app)
      .post("/graphql")
      .send({
        query: loginMutation,
        variables: {
          email: "locked@example.test",
          password: "Password123"
        }
      })
      .expect(200);

    expect(lockedResponse.body.errors[0].extensions).toMatchObject({
      code: "FORBIDDEN",
      domainCode: "ACCOUNT_LOCKED"
    });

    await UserModel.create({
      full_name: "Active User",
      email: "active@example.test",
      password_hash: await hashPassword("Password123"),
      roles: ["learner"],
      is_active: true
    });

    const loginResponse = await request(app)
      .post("/graphql")
      .send({
        query: loginMutation,
        variables: {
          email: "active@example.test",
          password: "Password123"
        }
      })
      .expect(200);

    expect(loginResponse.body.errors).toBeUndefined();
    expect(loginResponse.body.data.login.user.email).toBe("active@example.test");
  });

  it("updates only the current user's profile fields", async () => {
    const agent = request.agent(app);

    await agent
      .post("/graphql")
      .send({
        query: registerMutation,
        variables: {
          input: {
            full_name: "Profile User",
            email: "profile@example.test",
            password: "Password123"
          }
        }
      })
      .expect(200);

    const updateResponse = await agent
      .post("/graphql")
      .send({
        query: `
          mutation UpdateMyProfile($input: UpdateMyProfileInput!) {
            updateMyProfile(input: $input) {
              full_name
              email
              bio
              avatar_url
            }
          }
        `,
        variables: {
          input: {
            full_name: "Profile Updated",
            bio: "Learning through focused lessons",
            avatar_url: "https://example.test/avatar.png"
          }
        }
      })
      .expect(200);

    expect(updateResponse.body.errors).toBeUndefined();
    expect(updateResponse.body.data.updateMyProfile).toMatchObject({
      full_name: "Profile Updated",
      email: "profile@example.test",
      bio: "Learning through focused lessons",
      avatar_url: "https://example.test/avatar.png"
    });
  });

  it("supports refresh token rotation and logout", async () => {
    const agent = request.agent(app);

    await agent
      .post("/graphql")
      .send({
        query: registerMutation,
        variables: {
          input: {
            full_name: "Session User",
            email: "session@example.test",
            password: "Password123"
          }
        }
      })
      .expect(200);

    const refreshResponse = await agent
      .post("/graphql")
      .send({
        query: `
          mutation RefreshToken {
            refreshToken {
              accessToken
            }
          }
        `
      })
      .expect(200);

    expect(refreshResponse.body.errors).toBeUndefined();
    expect(refreshResponse.body.data.refreshToken.accessToken).toBeTruthy();
    expect(await RefreshTokenModel.countDocuments()).toBe(2);
    expect(await RefreshTokenModel.countDocuments({ revoked_at: { $ne: null } })).toBe(1);

    const logoutResponse = await agent
      .post("/graphql")
      .send({
        query: `
          mutation Logout {
            logout {
              success
            }
          }
        `
      })
      .expect(200);

    expect(logoutResponse.body.errors).toBeUndefined();
    expect(logoutResponse.body.data.logout.success).toBe(true);

    const meResponse = await agent.post("/graphql").send({ query: meQuery }).expect(200);

    expect(meResponse.body.errors[0].extensions.code).toBe("UNAUTHENTICATED");
  });

  it("uses a safe forgot-password response and one-time reset tokens", async () => {
    await UserModel.create({
      full_name: "Reset User",
      email: "reset@example.test",
      password_hash: await hashPassword("Password123"),
      roles: ["learner"],
      is_active: true
    });

    const forgotResponse = await request(app)
      .post("/graphql")
      .send({
        query: `
          mutation ForgotPassword($email: String!) {
            forgotPassword(email: $email) {
              success
              message
            }
          }
        `,
        variables: {
          email: "reset@example.test"
        }
      })
      .expect(200);

    expect(forgotResponse.body.errors).toBeUndefined();
    expect(forgotResponse.body.data.forgotPassword.success).toBe(true);
    expect(getMockEmailOutbox()).toHaveLength(1);

    const resetToken = extractResetTokenFromOutbox();
    const resetResponse = await request(app)
      .post("/graphql")
      .send({
        query: `
          mutation ResetPassword($token: String!, $newPassword: String!) {
            resetPassword(token: $token, newPassword: $newPassword) {
              success
            }
          }
        `,
        variables: {
          token: resetToken,
          newPassword: "NewPassword123"
        }
      })
      .expect(200);

    expect(resetResponse.body.errors).toBeUndefined();
    expect(resetResponse.body.data.resetPassword.success).toBe(true);

    const reusedResponse = await request(app)
      .post("/graphql")
      .send({
        query: `
          mutation ResetPassword($token: String!, $newPassword: String!) {
            resetPassword(token: $token, newPassword: $newPassword) {
              success
            }
          }
        `,
        variables: {
          token: resetToken,
          newPassword: "AnotherPassword123"
        }
      })
      .expect(200);

    expect(reusedResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "token"
    });

    const oldLoginResponse = await request(app)
      .post("/graphql")
      .send({
        query: loginMutation,
        variables: {
          email: "reset@example.test",
          password: "Password123"
        }
      })
      .expect(200);

    expect(oldLoginResponse.body.errors[0].extensions.code).toBe("UNAUTHENTICATED");

    const newLoginResponse = await request(app)
      .post("/graphql")
      .send({
        query: loginMutation,
        variables: {
          email: "reset@example.test",
          password: "NewPassword123"
        }
      })
      .expect(200);

    expect(newLoginResponse.body.errors).toBeUndefined();
    expect(newLoginResponse.body.data.login.user.email).toBe("reset@example.test");
  });
});
